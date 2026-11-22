import { ChangeDetectionStrategy, Component, computed, input, signal } from '@angular/core';
import { GithubStatsConstant } from '@open-profiler/constants/github-stats.constant';
import { IGithubStats } from '@open-profiler/models/github-stats.model';

/** A headline number with its caption. */
interface IFigure {
  value: string;
  label: string;
}

/** One cell of the heatmap: its color class and the sentence shown on hover. */
interface ICell {
  classes: string;
  label: string;
}

/** Tooltip anchor: the top-center of the hovered cell, in pixels from the grid's corner. */
interface ITooltip {
  label: string;
  x: number;
  y: number;
}

const NUMBER_FORMAT = new Intl.NumberFormat('en-US');
const DATE_FORMAT = new Intl.DateTimeFormat('en-US', {
  month: 'short',
  day: 'numeric',
  year: 'numeric',
  timeZone: 'UTC',
});

/** Keeps the tooltip inside the grid: half its width, as a rough margin from either edge. */
const TOOLTIP_EDGE_PX = 96;

/**
 * GitHub activity: four headline numbers, the last twelve months as a calendar heatmap in the
 * primary color, and the main languages of the user's own repositories. Hovering a day enlarges
 * its cell and shows how many contributions it holds. It only draws data it is given (see
 * `scripts/github-stats.mjs`), so it never calls GitHub from the browser.
 */
@Component({
  standalone: true,
  selector: 'open-profiler-github-stats',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
  templateUrl: './github-stats.component.html',
})
export class GithubStatsComponent {
  readonly stats = input.required<IGithubStats>();

  protected readonly levelClasses = GithubStatsConstant.LEVEL_CLASSES;
  protected readonly tooltip = signal<ITooltip | null>(null);

  protected readonly profileUrl = computed(() => `https://github.com/${this.stats().username}`);

  protected readonly figures = computed<IFigure[]>(() => {
    const { contributions, repos, stars, since } = this.stats();
    return [
      { value: NUMBER_FORMAT.format(contributions), label: 'Contributions, last 12 months' },
      { value: NUMBER_FORMAT.format(repos), label: 'Public repositories' },
      { value: NUMBER_FORMAT.format(stars), label: 'Stars received' },
      { value: String(new Date().getFullYear() - since), label: `Years on GitHub, since ${since}` },
    ];
  });

  /** Every day of the heatmap in column order (week by week); `null` marks padding cells. */
  protected readonly cells = computed<(ICell | null)[]>(() =>
    this.stats()
      .weeks.flat()
      .map((day) => {
        if (!day) return null;
        const date = DATE_FORMAT.format(new Date(`${day.date}T00:00:00Z`));
        return {
          classes:
            GithubStatsConstant.LEVEL_CLASSES[day.level] ?? GithubStatsConstant.LEVEL_CLASSES[0],
          label:
            day.count === 0
              ? `No contributions on ${date}`
              : `${NUMBER_FORMAT.format(day.count)} contribution${day.count === 1 ? '' : 's'} on ${date}`,
        };
      }),
  );

  protected readonly summary = computed(
    () =>
      `${NUMBER_FORMAT.format(this.stats().contributions)} GitHub contributions in the last twelve months, shown as a calendar heatmap.`,
  );

  /** Places the tooltip over the day under the pointer. */
  protected showTooltip(event: PointerEvent): void {
    const cell = (event.target as HTMLElement).closest<HTMLElement>('[data-label]');
    if (!cell) return;

    const grid = event.currentTarget as HTMLElement;
    const cellBox = cell.getBoundingClientRect();
    const gridBox = grid.getBoundingClientRect();
    const center = cellBox.left - gridBox.left + cellBox.width / 2;

    this.tooltip.set({
      label: cell.dataset['label'] ?? '',
      x: Math.min(Math.max(center, TOOLTIP_EDGE_PX), gridBox.width - TOOLTIP_EDGE_PX),
      y: cellBox.top - gridBox.top,
    });
  }

  protected hideTooltip(): void {
    this.tooltip.set(null);
  }
}
