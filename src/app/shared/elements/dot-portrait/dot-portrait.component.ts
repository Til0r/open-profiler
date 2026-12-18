import { DOCUMENT, NgOptimizedImage } from '@angular/common';
import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  ElementRef,
  inject,
  input,
  signal,
  viewChild,
} from '@angular/core';
import { DotPortraitConstant as C } from '@open-profiler/constants/dot-portrait.constant';
import { ImageErrorHandlerDirective } from '@open-profiler/directives/image-error-handler.directive';

/** Position state of every dot, kept in flat typed arrays so a frame allocates nothing. */
interface IDotField {
  count: number;
  homeX: Float32Array;
  homeY: Float32Array;
  x: Float32Array;
  y: Float32Array;
  vx: Float32Array;
  vy: Float32Array;
  radius: Float32Array;
}

/** Cursor position in canvas CSS pixels, or `null` when it is away from the portrait. */
type PointerPoint = { x: number; y: number } | null;

/**
 * Portrait drawn as a grid of dots in the accent color. On desktop with a mouse, dots near the
 * cursor are pushed aside and spring back. On touch devices and with reduced motion it shows the
 * still dot picture, and below the desktop breakpoint the plain photo.
 * Everything runs in the browser only; prerendered HTML contains the photo.
 */
@Component({
  standalone: true,
  selector: 'open-profiler-dot-portrait',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
  imports: [NgOptimizedImage, ImageErrorHandlerDirective],
  templateUrl: './dot-portrait.component.html',
})
export class DotPortraitComponent {
  private readonly document = inject(DOCUMENT);
  private readonly destroyRef = inject(DestroyRef);

  readonly src = input.required<string>();
  readonly alt = input.required<string>();

  protected readonly ready = signal(false);

  private readonly photo = viewChild.required<ElementRef<HTMLImageElement>>('photo');
  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');

  private field: IDotField | null = null;
  private pointer: PointerPoint = null;
  private frame = 0;
  private cssWidth = 0;
  private cssHeight = 0;

  constructor() {
    afterNextRender(() => this.start());
  }

  private start(): void {
    const win = this.document.defaultView;
    if (!win || !win.matchMedia(`(min-width: ${C.MIN_VIEWPORT_PX}px)`).matches) return;

    const interactive =
      win.matchMedia(C.FINE_POINTER_QUERY).matches &&
      !win.matchMedia(C.REDUCED_MOTION_QUERY).matches;

    const image = this.photo().nativeElement;
    const build = (): void => this.build();
    if (image.complete && image.naturalWidth > 0) build();
    else image.addEventListener('load', build, { once: true });

    const resize = new ResizeObserver(() => {
      if (this.field) this.build();
    });
    resize.observe(this.canvas().nativeElement);

    const theme = new MutationObserver(() => this.draw());
    theme.observe(this.document.documentElement, { attributes: true, attributeFilter: ['class'] });

    const move = (event: PointerEvent): void => this.onPointerMove(event);
    if (interactive) win.addEventListener('pointermove', move, { passive: true });

    this.destroyRef.onDestroy(() => {
      resize.disconnect();
      theme.disconnect();
      image.removeEventListener('load', build);
      win.removeEventListener('pointermove', move);
      cancelAnimationFrame(this.frame);
    });
  }

  /** Samples the photo into a coarse grid and sizes one dot per cell by how much lighter it is than the background. */
  private build(): void {
    const canvas = this.canvas().nativeElement;
    const image = this.photo().nativeElement;
    const rect = canvas.getBoundingClientRect();
    if (rect.width === 0) return;

    const dpr = Math.min(this.document.defaultView?.devicePixelRatio ?? 1, 2);
    this.cssWidth = rect.width;
    this.cssHeight = rect.height;
    canvas.width = Math.round(rect.width * dpr);
    canvas.height = Math.round(rect.height * dpr);
    canvas.getContext('2d')?.setTransform(dpr, 0, 0, dpr, 0, 0);

    const columns = C.COLUMNS;
    const rows = Math.round((columns * image.naturalHeight) / image.naturalWidth);
    const sampler = this.document.createElement('canvas');
    sampler.width = columns;
    sampler.height = rows;
    const sampleContext = sampler.getContext('2d', { willReadFrequently: true });
    if (!sampleContext) return;
    sampleContext.drawImage(image, 0, 0, columns, rows);
    const { data } = sampleContext.getImageData(0, 0, columns, rows);

    const luminanceAt = (column: number, row: number): number => {
      const index = (row * columns + column) * 4;
      return (0.2126 * data[index] + 0.7152 * data[index + 1] + 0.0722 * data[index + 2]) / 255;
    };
    const background =
      (luminanceAt(0, 0) +
        luminanceAt(columns - 1, 0) +
        luminanceAt(0, rows - 1) +
        luminanceAt(columns - 1, rows - 1)) /
      4;

    const sorted = Array.from({ length: columns * rows }, (_, i) =>
      luminanceAt(i % columns, Math.floor(i / columns)),
    ).sort((a, b) => a - b);
    const highlight = sorted[Math.floor((sorted.length - 1) * C.HIGHLIGHT_PERCENTILE)];
    const span = Math.max(highlight - background, 0.05);

    const cellWidth = this.cssWidth / columns;
    const cellHeight = this.cssHeight / rows;
    const cell = Math.min(cellWidth, cellHeight);
    const total = columns * rows;
    const field: IDotField = {
      count: 0,
      homeX: new Float32Array(total),
      homeY: new Float32Array(total),
      x: new Float32Array(total),
      y: new Float32Array(total),
      vx: new Float32Array(total),
      vy: new Float32Array(total),
      radius: new Float32Array(total),
    };

    for (let row = 0; row < rows; row++) {
      for (let column = 0; column < columns; column++) {
        // Lighter than the background means bigger dot: the subject is drawn, the backdrop stays empty.
        const lift = Math.min(1, Math.max(0, (luminanceAt(column, row) - background) / span));
        const contrast = lift ** C.CONTRAST_GAMMA;
        if (contrast < C.MIN_CONTRAST) continue;
        const i = field.count++;
        field.homeX[i] = field.x[i] = (column + 0.5) * cellWidth;
        field.homeY[i] = field.y[i] = (row + 0.5) * cellHeight;
        field.radius[i] = cell * (C.RADIUS_BASE + C.RADIUS_RANGE * contrast);
      }
    }

    this.field = field;
    this.draw();
    this.ready.set(true);
  }

  private onPointerMove(event: PointerEvent): void {
    if (!this.field) return;
    const rect = this.canvas().nativeElement.getBoundingClientRect();
    const reach = this.cssWidth * C.REPEL_RADIUS;
    const x = event.clientX - rect.left;
    const y = event.clientY - rect.top;
    const near = x > -reach && x < rect.width + reach && y > -reach && y < rect.height + reach;
    this.pointer = near ? { x, y } : null;
    if (near && !this.frame) this.frame = requestAnimationFrame(() => this.step());
  }

  /** One physics step: push away from the cursor, spring home, damp. Stops once everything rests. */
  private step(): void {
    const field = this.field;
    if (!field) return;
    const reach = this.cssWidth * C.REPEL_RADIUS;
    const force = this.cssWidth * C.REPEL_FORCE;
    let moving = this.pointer !== null;

    for (let i = 0; i < field.count; i++) {
      if (this.pointer) {
        const dx = field.x[i] - this.pointer.x;
        const dy = field.y[i] - this.pointer.y;
        const distance = Math.hypot(dx, dy);
        if (distance < reach && distance > 0.001) {
          const push = (1 - distance / reach) ** 2 * force;
          field.vx[i] += (dx / distance) * push;
          field.vy[i] += (dy / distance) * push;
        }
      }
      field.vx[i] = (field.vx[i] + (field.homeX[i] - field.x[i]) * C.SPRING) * C.DAMPING;
      field.vy[i] = (field.vy[i] + (field.homeY[i] - field.y[i]) * C.SPRING) * C.DAMPING;
      field.x[i] += field.vx[i];
      field.y[i] += field.vy[i];

      if (
        Math.abs(field.vx[i]) > C.REST_EPSILON ||
        Math.abs(field.vy[i]) > C.REST_EPSILON ||
        Math.abs(field.x[i] - field.homeX[i]) > C.REST_EPSILON ||
        Math.abs(field.y[i] - field.homeY[i]) > C.REST_EPSILON
      ) {
        moving = true;
      }
    }

    this.draw();
    this.frame = moving ? requestAnimationFrame(() => this.step()) : 0;
  }

  private draw(): void {
    const field = this.field;
    const canvas = this.canvas().nativeElement;
    const context = canvas.getContext('2d');
    if (!field || !context) return;

    context.clearRect(0, 0, this.cssWidth, this.cssHeight);
    // The canvas has `text-accent`, so its computed color is the resolved accent for the active theme.
    context.fillStyle = getComputedStyle(canvas).color;
    context.beginPath();
    for (let i = 0; i < field.count; i++) {
      const radius = field.radius[i];
      context.moveTo(field.x[i] + radius, field.y[i]);
      context.arc(field.x[i], field.y[i], radius, 0, Math.PI * 2);
    }
    context.fill();
  }
}
