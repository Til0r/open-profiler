import { IconModel } from './icon.model';

export interface ProjectModel {
  name: string;
  heroLink?: string;
  /** Pixel size of the cover image, so the page reserves its exact proportions and never crops it. */
  heroWidth?: number;
  heroHeight?: number;
  redirect?: string;
  description: string;
  /** Main technologies, shown as a "Built with ..." line. */
  stack?: string[];
  socials?: IconModel[];
}
