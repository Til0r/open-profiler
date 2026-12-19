import { ChangeDetectionStrategy, Component, computed, input, signal } from '@angular/core';
import { GithubStatsConstant } from '@open-profiler/constants/github-stats.constant';
import { IGithubStats } from '@open-profiler/models/github-stats.model';
import { injectUiStrings } from '@open-profiler/utils/ui-strings.util';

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

/** Keeps the tooltip inside the grid: half its width, as a rough margin from either edge. */
const TOOLTIP_EDGE_PX = 96;

/**
 * GitHub activity: four headline numbers, the last twelve months as a calendar heatmap in the
 * primary color, and the main languages of the user's own repositories. Hovering a day enlarges
 * its cell and shows how many contributions it holds. It only draws data it is given: the page
 * prerenders the numbers of the last build (`scripts/github-stats.mjs`) and `GithubStatsService`
 * swaps in fresh ones in the browser.
 */
@Component({
  standalone: true,
  selector: 'open-profiler-github-stats',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'block' },
  templateUrl: './github-stats.component.html',
})
export class GithubStatsComponent {
  protected readonly ui = injectUiStrings();
  private readonly numbers = new Intl.NumberFormat(this.ui.intlLocale);
  private readonly dates = new Intl.DateTimeFormat(this.ui.intlLocale, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    timeZone: 'UTC',
  });

  readonly stats = input.required<IGithubStats>();

  protected readonly levelClasses = GithubStatsConstant.LEVEL_CLASSES;
  protected readonly tooltip = signal<ITooltip | null>(null);

  protected readonly profileUrl = computed(() => `https://github.com/${this.stats().username}`);

  protected readonly figures = computed<IFigure[]>(() => {
    const { contributions, repos, stars, since } = this.stats();
    const text = this.ui.githubStats;
    return [
      { value: this.numbers.format(contributions), label: text.contributionsLastYear },
      { value: this.numbers.format(repos), label: text.publicRepositories },
      { value: this.numbers.format(stars), label: text.starsReceived },
      { value: String(new Date().getFullYear() - since), label: text.yearsOnGithub(since) },
    ];
  });

  /** Every day of the heatmap in column order (week by week); `null` marks padding cells. */
  protected readonly cells = computed<(ICell | null)[]>(() =>
    this.stats()
      .weeks.flat()
      .map((day) => {
        if (!day) return null;
        const date = this.dates.format(new Date(`${day.date}T00:00:00Z`));
        const text = this.ui.githubStats;
        return {
          classes:
            GithubStatsConstant.LEVEL_CLASSES[day.level] ?? GithubStatsConstant.LEVEL_CLASSES[0],
          label:
            day.count === 0
              ? text.noContributions(date)
              : text.contributionsOn(this.numbers.format(day.count), day.count, date),
        };
      }),
  );

  protected readonly summary = computed(() =>
    this.ui.githubStats.summary(this.numbers.format(this.stats().contributions)),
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
