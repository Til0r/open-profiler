import { DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { DurationPipe } from '@open-profiler/pipes/duration.pipe';
import { ExperienceModel } from '@open-profiler/models/experience.model';
import { PortfolioMotionDirective } from '@open-profiler/directives/portfolio-motion.directive';
import { BadgesComponent } from '../badges/badges.component';
import { injectUiStrings } from '@open-profiler/utils/ui-strings.util';

/**
 * Experience or education entries. At the top level they render as a vertical timeline; entries
 * nested inside another entry (`nested`) render as plain stacked cards.
 */
@Component({
  standalone: true,
  selector: 'open-profiler-experience',
  styleUrl: './experience.component.scss',
  imports: [DatePipe, DurationPipe, BadgesComponent, PortfolioMotionDirective],
  templateUrl: './experience.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ExperienceComponent {
  protected readonly ui = injectUiStrings();

  colorBadges = input<string>('');
  experiences = input<ExperienceModel[]>([]);
  nested = input(false);
}
