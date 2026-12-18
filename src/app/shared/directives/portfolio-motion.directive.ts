import {
  afterNextRender,
  DestroyRef,
  Directive,
  ElementRef,
  inject,
  input,
  NgZone,
} from '@angular/core';
import { animate, cubicBezier, onScroll, stagger, type JSAnimation } from 'animejs';
import { ThemeConstant } from '@open-profiler/constants/theme.constant';

const easeOut = cubicBezier(0.23, 1, 0.32, 1);

@Directive({
  // The configured hyphenated prefix cannot match a camelCase attribute.
  // eslint-disable-next-line @angular-eslint/directive-selector
  selector: '[openProfilerMotion]',
})
export class PortfolioMotionDirective {
  readonly openProfilerMotion = input.required<'hero' | 'projects' | 'timeline' | 'section'>();

  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private readonly destroyRef = inject(DestroyRef);
  private readonly zone = inject(NgZone);
  private readonly running = new Set<JSAnimation>();

  constructor() {
    afterNextRender(() => this.zone.runOutsideAngular(() => this.start()));
  }

  private start(): void {
    const view = this.host.ownerDocument.defaultView;
    const preference = view?.matchMedia('(prefers-reduced-motion: reduce)');
    if (!view || preference?.matches || this.host.closest('.' + ThemeConstant.NO_MOTION)) return;

    const motion = this.openProfilerMotion();
    const observer =
      motion === 'projects'
        ? this.observeOnce('[data-project-cover]', (cover, delay) =>
            this.animateCover(cover, delay),
          )
        : motion === 'section'
          ? this.observeOnce(
              ':scope > open-profiler-section-title h2, [data-section-part]',
              (part, delay) => this.animateSectionPart(part, delay),
            )
          : undefined;
    const stopTimeline = motion === 'timeline' ? this.animateTimeline() : undefined;
    const stop = () => {
      observer?.disconnect();
      stopTimeline?.();
      for (const animation of this.running) animation.revert();
      this.running.clear();
    };
    const onPreferenceChange = (event: MediaQueryListEvent) => {
      if (event.matches) stop();
    };

    preference?.addEventListener('change', onPreferenceChange);
    this.destroyRef.onDestroy(() => {
      preference?.removeEventListener('change', onPreferenceChange);
      stop();
    });

    if (motion === 'hero' && !view.location.hash) this.animateHero();
  }

  private animateHero(): void {
    const parts = [...this.host.querySelectorAll<HTMLElement>('[data-hero-part]')];
    this.play(parts, {
      opacity: { from: 0.65 },
      y: { from: 8, to: 0 },
      delay: stagger(60),
      duration: 380,
    });

    this.play(this.host.querySelector('[data-portrait-ring]'), {
      rotate: { from: -100, to: 0 },
      scale: { from: 0.93, to: 1 },
      opacity: { from: 0.25, to: 1 },
      duration: 780,
    });

    this.play(this.host.querySelector('[data-headline-rule]'), {
      scaleX: { from: 0, to: 1 },
      delay: 160,
      duration: 560,
    });
  }

  private animateTimeline(): (() => void) | undefined {
    const progress = this.host.querySelector<HTMLElement>('[data-timeline-progress]');
    const rail = progress?.parentElement;
    if (!progress || !rail) return;

    const entries = [...this.host.querySelectorAll<HTMLElement>(':scope > ol > .timeline-entry')];
    const updateMarkers = (fraction: number) => {
      const distance = fraction * rail.offsetHeight;
      let current = -1;
      for (const entry of entries) {
        if (fraction <= 0 || entry.offsetTop > distance) break;
        current++;
      }

      entries.forEach((entry, index) => {
        entry.toggleAttribute('data-reached', index <= current);
        entry.toggleAttribute('data-current', index === current);
      });
    };
    const scroll = onScroll({
      target: rail,
      enter: '65% top',
      leave: '65% bottom',
      sync: true,
      onUpdate: ({ progress }) => updateMarkers(progress),
    });
    const animation = animate(progress, {
      scaleY: { from: 0, to: 1 },
      ease: 'linear',
      autoplay: scroll,
    });

    return () => {
      scroll.revert();
      animation.revert();
      updateMarkers(0);
    };
  }

  private animateSectionPart(part: Element, delay: number): void {
    this.play(part, {
      y: { from: 14, to: 0 },
      opacity: { from: 0.5, to: 1 },
      ...(part.tagName === 'H2' ? { color: { from: 'var(--accent)' } } : {}),
      delay,
      duration: 480,
    });
  }

  private animateCover(cover: Element, delay: number): void {
    this.play(cover.querySelector('[data-project-image]'), {
      scale: { from: 1.09, to: 1 },
      opacity: { from: 0.45, to: 1 },
      delay,
      duration: 700,
    });
  }

  private observeOnce(
    selector: string,
    reveal: (target: Element, delay: number) => void,
  ): IntersectionObserver | undefined {
    if (typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries
          .filter((entry) => entry.isIntersecting)
          .forEach(({ target }, index) => {
            observer.unobserve(target);
            reveal(target, Math.min(index, 4) * 55);
          });
      },
      { threshold: 0.1 },
    );

    for (const target of this.host.querySelectorAll(selector)) observer.observe(target);
    return observer;
  }

  private play(
    targets: Element | Element[] | null,
    parameters: Parameters<typeof animate>[1],
  ): void {
    if (!targets || (Array.isArray(targets) && !targets.length)) return;

    const animation = animate(targets, {
      ...parameters,
      ease: easeOut,
      onComplete: (completed) => {
        this.running.delete(completed);
        completed.revert();
      },
    });
    this.running.add(animation);
  }
}
