import { NgOptimizedImage } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { ImageErrorHandlerDirective } from '@open-profiler/directives/image-error-handler.directive';
import { ProjectModel } from '@open-profiler/models/project.model';
import { injectUiStrings } from '@open-profiler/utils/ui-strings.util';
import { SocialsComponent } from '../socials/socials.component';

/**
 * One project as a list row: name, description, stack and an "Open project" label on the left, a
 * preview on the right. The whole row is a single link target when the project has a `redirect`.
 */
@Component({
  standalone: true,
  selector: 'open-profiler-project-card',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgOptimizedImage, ImageErrorHandlerDirective, SocialsComponent],
  host: { class: 'block' },
  templateUrl: './project-card.component.html',
})
export class ProjectCardComponent {
  protected readonly ui = injectUiStrings();

  readonly project = input.required<ProjectModel>();

  /** The stack as one comma-separated string, or an empty string when none is given. */
  protected readonly stackLabel = computed(() => this.project().stack?.join(', ') ?? '');
}
