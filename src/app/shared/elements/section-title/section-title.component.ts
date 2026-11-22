import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** Small uppercase section label with an optional number ("01") and item count. */
@Component({
  standalone: true,
  selector: 'open-profiler-section-title',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
  templateUrl: './section-title.component.html',
})
export class SectionTitleComponent {
  readonly title = input.required<string>();
  /** Zero-padded position of the section, such as "02". */
  readonly number = input<string>();
  readonly count = input<number>();
}
