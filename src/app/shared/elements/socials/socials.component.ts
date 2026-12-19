import { NgOptimizedImage } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { EIconName } from '@open-profiler/constants/icon-name.constant';
import { ImageErrorHandlerDirective } from '@open-profiler/directives/image-error-handler.directive';
import { IconComponent } from '../icon/icon.component';
import { IconModel } from '@open-profiler/models/icon.model';
import { setLinkIcon } from '@open-profiler/utils/badges.util';
import { socialLabel } from '@open-profiler/utils/social-label.util';
import { injectUiStrings } from '@open-profiler/utils/ui-strings.util';

@Component({
  standalone: true,
  selector: 'open-profiler-socials',
  styleUrl: './socials.component.scss',
  templateUrl: './socials.component.html',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [NgOptimizedImage, ImageErrorHandlerDirective, IconComponent],
})
export class SocialsComponent {
  protected readonly ui = injectUiStrings();

  protected readonly icons = EIconName;

  color = input('3EA44F');
  socials = input<IconModel[]>([]);
  /** Renders text links ("GitHub", "LinkedIn") instead of icons. */
  plain = input(false);
  /**
   * Marks the links as the owner's own profiles (`rel="me"`), which lets search engines tie them to
   * the same person. Leave it off for third-party links such as app stores.
   */
  ownProfiles = input(false);

  /** The `rel` value shared by every link in the template. */
  protected readonly linkRel = computed(() => (this.ownProfiles() ? 'me noopener' : 'noopener'));

  socialsMapped = computed(() => setLinkIcon(this.socials(), this.color()));
  socialsLabelled = computed(() =>
    this.socials().map((social) => ({ ...social, label: socialLabel(social) })),
  );
}
