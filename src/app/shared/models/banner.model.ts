import { IconModel } from './icon.model';

export interface BannerModel {
  name: string;
  role: string;
  city: string;
  /** One-sentence positioning statement shown large in the hero. */
  headline?: string;
  /** Part of `headline` to highlight with the primary color; ignored if it is not in the headline. */
  headlineHighlight?: string;
  avatarUrl?: string;
  socials?: IconModel[];
}
