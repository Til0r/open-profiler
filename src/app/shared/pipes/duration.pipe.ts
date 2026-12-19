import { inject, Pipe, PipeTransform } from '@angular/core';
import { ExperienceModel } from '@open-profiler/models/experience.model';
import { UI_LOCALE } from '@open-profiler/utils/ui-strings.util';
import { UiStringsConstant } from '@open-profiler/constants/ui-strings.constant';

const MONTHS_PER_YEAR = 12;

/**
 * Turns an experience date range into a short span such as "1 yr 4 mos" ("1 anno 4 mesi" in Italian).
 * An open range (no `end`) counts up to today, and any range is at least one month.
 */
@Pipe({ name: 'duration', standalone: true })
export class DurationPipe implements PipeTransform {
  private readonly units = UiStringsConstant.ALL[inject(UI_LOCALE)].duration;

  transform(date: ExperienceModel['date']): string {
    const start = new Date(date.start);
    const end = date.end ? new Date(date.end) : new Date();
    const totalMonths = Math.max(
      (end.getFullYear() - start.getFullYear()) * MONTHS_PER_YEAR +
        end.getMonth() -
        start.getMonth(),
      1,
    );
    const years = Math.floor(totalMonths / MONTHS_PER_YEAR);
    const months = totalMonths % MONTHS_PER_YEAR;

    return [
      years ? `${years} ${years > 1 ? this.units.years : this.units.year}` : '',
      months ? `${months} ${months > 1 ? this.units.months : this.units.month}` : '',
    ]
      .filter(Boolean)
      .join(' ');
  }
}
