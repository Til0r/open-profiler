import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  inject,
  input,
  signal,
} from '@angular/core';

/** How often the clock re-reads the time; the display only changes every minute. */
const REFRESH_MS = 30_000;

/**
 * The current time in a given time zone, as a short " · 14:32" suffix. It only exists in the
 * browser: the prerendered page has no time to show, so it renders nothing until the page runs.
 */
@Component({
  standalone: true,
  selector: 'open-profiler-local-time',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `@if (time(); as time) {
    <span>
      · <span class="tabular-nums">{{ time }}</span></span
    >
  }`,
})
export class LocalTimeComponent {
  /** IANA time zone name, such as `Europe/Rome`. */
  readonly timeZone = input.required<string>();

  protected readonly time = signal('');

  constructor() {
    const destroyRef = inject(DestroyRef);

    afterNextRender(() => {
      const update = (): void =>
        this.time.set(
          new Intl.DateTimeFormat('en-GB', {
            hour: '2-digit',
            minute: '2-digit',
            timeZone: this.timeZone(),
          }).format(new Date()),
        );

      update();
      const timer = setInterval(update, REFRESH_MS);
      destroyRef.onDestroy(() => clearInterval(timer));
    });
  }
}
