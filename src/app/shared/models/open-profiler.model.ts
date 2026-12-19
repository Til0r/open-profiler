import { BadgesModel } from './badges.model';
import { BannerModel } from './banner.model';
import { ColorModel } from './color.model';
import { ContactModel } from './contact.model';
import { ExperienceModel } from './experience.model';
import { GithubModel } from './github.model';
import { ProjectModel } from './project.model';

export interface OpenProfilerModel {
  /** Set to `false` to turn off every animation and transition. Defaults to `true`. */
  animations?: boolean;
  /** When set, the page shows a GitHub activity section (numbers come from `scripts/github-stats.mjs`). */
  github?: GithubModel;
  about: string;
  /** A line to remember you by, shown under the bio as a quotation. */
  motto?: string;
  banner: BannerModel;
  badges: BadgesModel;
  contact: ContactModel;
  projects: ProjectModel[];
  color: Partial<ColorModel>;
  education: ExperienceModel[];
  experiences: ExperienceModel[];
}
