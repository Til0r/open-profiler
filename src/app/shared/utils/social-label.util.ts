import { SocialLabelConstant } from '@open-profiler/constants/social-label.constant';
import { IconModel } from '@open-profiler/models/icon.model';

const capitalize = (text: string): string => text.charAt(0).toUpperCase() + text.slice(1);

/**
 * Visible name of a social link: the known display name for its icon, otherwise the site it points
 * to (so two links sharing one icon still read differently), otherwise the capitalized icon name.
 */
export const socialLabel = (social: IconModel): string => {
  const known = SocialLabelConstant.LABEL[social.icon];
  if (known) return known;

  try {
    const site = new URL(social.redirect ?? '').hostname.replace(/^(www|developers)\./, '');
    return capitalize(site.split('.')[0]);
  } catch {
    return capitalize(social.icon);
  }
};
