import { Pipe, PipeTransform } from '@angular/core';
import { ExperienceModel } from '@open-profiler/models/experience.model';

const MONTHS_PER_YEAR = 12;

/**
 * Turns an experience date range into a short span such as "1 yr 4 mos".
 * An open range (no `end`) counts up to today, and any range is at least one month.
 */
@Pipe({ name: 'duration', standalone: true })
export class DurationPipe implements PipeTransform {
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
      years ? `${years} ${years > 1 ? 'yrs' : 'yr'}` : '',
      months ? `${months} ${months > 1 ? 'mos' : 'mo'}` : '',
    ]
      .filter(Boolean)
      .join(' ');
  }
}
