import { DOCUMENT } from '@angular/common';
import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  inject,
  input,
  signal,
} from '@angular/core';
import { INavItem } from '@open-profiler/models/nav-item.model';
import { IconComponent } from '../icon/icon.component';

/** Band of the viewport, in the middle, where a section counts as the one being read. */
const ACTIVE_BAND_MARGIN = '-45% 0px -50% 0px';

/** Above this scroll offset (the hero) no section counts as active. */
const NAV_TOP_OFFSET_PX = 200;

/**
 * Sticky section menu. It highlights the section currently in the middle of the viewport using an
 * `IntersectionObserver`, which only runs in the browser (never while prerendering).
 */
@Component({
  standalone: true,
  selector: 'open-profiler-nav',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [IconComponent],
  host: { class: 'sticky top-0 z-30 block bg-paper/85 backdrop-blur-md' },
  templateUrl: './nav.component.html',
})
export class NavComponent {
  private readonly document = inject(DOCUMENT);
  private readonly destroyRef = inject(DestroyRef);

  readonly items = input<INavItem[]>([]);

  protected readonly activeId = signal('');

  constructor() {
    afterNextRender(() => this.observeSections());
  }

  private observeSections(): void {
    const targets = this.items()
      .map((item) => this.document.getElementById(item.id))
      .filter((element): element is HTMLElement => element !== null);

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.find((entry) => entry.isIntersecting);
        if (visible) this.activeId.set(visible.target.id);
        else if ((this.document.defaultView?.scrollY ?? 0) < NAV_TOP_OFFSET_PX)
          this.activeId.set('');
      },
      { rootMargin: ACTIVE_BAND_MARGIN },
    );

    targets.forEach((target) => observer.observe(target));
    this.destroyRef.onDestroy(() => observer.disconnect());
  }
}
