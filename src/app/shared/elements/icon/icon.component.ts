import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { EIconName } from '@open-profiler/constants/icon-name.constant';

/**
 * Tailwind mask classes per icon. Each class name is written out in full so Tailwind can detect it;
 * the SVG files live in `src/assets/icons`.
 */
const ICON_MASK: Readonly<Record<EIconName, string>> = {
  [EIconName.ArrowUpRight]: "mask-[url('/assets/icons/arrow-up-right.svg')]",
  [EIconName.User]: "mask-[url('/assets/icons/user.svg')]",
  [EIconName.GraduationCap]: "mask-[url('/assets/icons/graduation-cap.svg')]",
  [EIconName.Code]: "mask-[url('/assets/icons/code.svg')]",
  [EIconName.Briefcase]: "mask-[url('/assets/icons/briefcase.svg')]",
  [EIconName.Layers]: "mask-[url('/assets/icons/layers.svg')]",
  [EIconName.GitPullRequest]: "mask-[url('/assets/icons/git-pull-request.svg')]",
  [EIconName.Activity]: "mask-[url('/assets/icons/activity.svg')]",
  [EIconName.Mail]: "mask-[url('/assets/icons/mail.svg')]",
};

/**
 * Decorative icon drawn as a CSS mask, so it takes the current text color and scales with the font
 * size (`1em`). It is hidden from assistive technology: pair it with visible text or an `aria-label`.
 */
@Component({
  standalone: true,
  selector: 'open-profiler-icon',
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: { class: 'inline-flex' },
  template: `<span
    aria-hidden="true"
    class="inline-block size-[1em] shrink-0 bg-current mask-contain mask-center mask-no-repeat"
    [class]="maskClass()"
  ></span>`,
})
export class IconComponent {
  readonly name = input.required<EIconName>();

  protected readonly maskClass = computed(() => ICON_MASK[this.name()]);
}
