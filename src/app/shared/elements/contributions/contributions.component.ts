import { NgOptimizedImage } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { EIconName } from '@open-profiler/constants/icon-name.constant';
import { ImageErrorHandlerDirective } from '@open-profiler/directives/image-error-handler.directive';
import { IGithubContribution } from '@open-profiler/models/github-contributions.model';
import { injectUiStrings } from '@open-profiler/utils/ui-strings.util';
import { IconComponent } from '../icon/icon.component';

/** One row of the list, with the texts already worked out. */
interface IContributionRow {
  repo: string;
  url: string;
  /** The owner's picture, or `null` when there is none. */
  avatar: string | null;
  /** First letter of the repository, shown in place of a missing picture. */
  initial: string;
  description: string | null;
  prsUrl: string;
  /** "3 merged pull requests". */
  prsLabel: string;
  /** Language and stars, e.g. "TypeScript · 101,609 stars"; empty when GitHub reports neither. */
  meta: string;
}

/**
 * Repositories the user does not own where their pull requests were merged: the owner's picture,
 * the repository, what it is, a link to the merged pull requests and, in a quiet line, its language
 * and stars.
 */
@Component({
  standalone: true,
  selector: 'open-profiler-contributions',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgOptimizedImage, ImageErrorHandlerDirective, IconComponent],
  host: { class: 'block' },
  templateUrl: './contributions.component.html',
})
export class ContributionsComponent {
  readonly contributions = input.required<IGithubContribution[]>();

  protected readonly ui = injectUiStrings();
  protected readonly icons = EIconName;
  private readonly numbers = new Intl.NumberFormat(this.ui.intlLocale);

  protected readonly rows = computed<IContributionRow[]>(() =>
    this.contributions().map((entry) => ({
      repo: entry.repo,
      url: entry.url,
      avatar: entry.avatar,
      initial: entry.repo.charAt(0).toUpperCase(),
      description: entry.description,
      prsUrl: entry.prsUrl,
      prsLabel: this.ui.contributions.mergedPullRequests(
        this.numbers.format(entry.mergedPrs),
        entry.mergedPrs,
      ),
      meta: [
        entry.language,
        entry.stars > 0
          ? this.ui.contributions.stars(this.numbers.format(entry.stars), entry.stars)
          : null,
      ]
        .filter(Boolean)
        .join(' · '),
    })),
  );
}
