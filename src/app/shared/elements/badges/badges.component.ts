import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { BadgeModel } from '@open-profiler/models/badge.model';
import { setLinkIcon, skillIconPath } from '@open-profiler/utils/badges.util';

@Component({
  standalone: true,
  selector: 'open-profiler-badges',
  styleUrl: './badges.component.scss',
  templateUrl: './badges.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BadgesComponent {
  color = input('3EA44F');
  list = input<BadgeModel[]>([]);
  /** Renders the labels as a text line separated by dots instead of icon chips. */
  plain = input(false);

  listMapped = computed(() => setLinkIcon(this.list(), this.color()));

  /** Tiles for the default view: the label and the CSS mask that draws its logo in one color. */
  tiles = computed(() =>
    this.list().map(({ label, icon }) => ({ label, mask: `url(${skillIconPath(icon)})` })),
  );
}
