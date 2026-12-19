import { DOCUMENT } from '@angular/common';
import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  inject,
  input,
  NgZone,
  signal,
} from '@angular/core';
import { INavItem } from '@open-profiler/models/nav-item.model';
import { injectUiStrings } from '@open-profiler/utils/ui-strings.util';
import { IconComponent } from '../icon/icon.component';

@Component({
  standalone: true,
  selector: 'open-profiler-nav',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [IconComponent],
  host: { class: 'sticky top-0 z-30 block bg-paper/85 backdrop-blur-md' },
  templateUrl: './nav.component.html',
  styles: `
    .section-links {
      --nav-item: 2rem;
      --nav-gap: 0.25rem;
    }

    .section-indicator {
      inset-inline-start: calc((var(--nav-item) - 1rem) / 2);
      transform: translateX(calc(var(--active-index) * (var(--nav-item) + var(--nav-gap))));
    }

    @media (min-width: 40rem) {
      .section-links {
        --nav-item: 2.25rem;
        --nav-gap: 0.375rem;
      }
    }

    @media (min-width: 48rem) {
      .section-links {
        --nav-item: 2.5rem;
        --nav-gap: 0.5rem;
      }
    }
  `,
})
export class NavComponent {
  protected readonly ui = injectUiStrings();

  private readonly document = inject(DOCUMENT);
  private readonly destroyRef = inject(DestroyRef);

  private readonly zone = inject(NgZone);

  readonly items = input<INavItem[]>([]);

  protected readonly activeId = signal('');
  protected readonly activeIndex = computed(() =>
    this.items().findIndex((item) => item.id === this.activeId()),
  );

  constructor() {
    afterNextRender(() => this.zone.runOutsideAngular(() => this.observeSections()));
  }

  private observeSections(): void {
    const targets = this.items()
      .map((item) => this.document.getElementById(item.id))
      .filter((element): element is HTMLElement => element !== null);

    const view = this.document.defaultView;
    if (!view || !targets.length) return;

    let frame: number | undefined;
    const update = () => {
      frame = undefined;
      const readingLine = view.innerHeight * 0.32;
      let current = '';
      for (const target of targets) {
        if (target.getBoundingClientRect().top > readingLine) break;
        current = target.id;
      }
      this.activeId.set(current);
    };
    const schedule = () => {
      frame ??= view.requestAnimationFrame(update);
    };

    view.addEventListener('scroll', schedule, { passive: true });
    view.addEventListener('resize', schedule);
    this.destroyRef.onDestroy(() => {
      view.removeEventListener('scroll', schedule);
      view.removeEventListener('resize', schedule);
      if (frame !== undefined) view.cancelAnimationFrame(frame);
    });
    update();
  }
}
