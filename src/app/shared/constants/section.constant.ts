import { EIconName } from './icon-name.constant';
import { TSectionId } from './ui-strings.constant';

export interface ISection {
  readonly id: TSectionId;
  /** Icon shown for the section in the top menu. */
  readonly icon: EIconName;
}

/** Page sections: the `id` is the anchor target for the nav menu; the visible names are in `UiStringsConstant`. */
export class SectionConstant {
  public static readonly ABOUT: ISection = { id: 'about', icon: EIconName.User };
  public static readonly EDUCATION: ISection = {
    id: 'education',
    icon: EIconName.GraduationCap,
  };
  public static readonly SKILLS: ISection = { id: 'skills', icon: EIconName.Code };
  public static readonly EXPERIENCE: ISection = {
    id: 'experience',
    icon: EIconName.Briefcase,
  };
  public static readonly PROJECTS: ISection = {
    id: 'projects',
    icon: EIconName.Layers,
  };
  public static readonly CONTRIBUTIONS: ISection = {
    id: 'contributions',
    icon: EIconName.GitPullRequest,
  };
  public static readonly ACTIVITY: ISection = {
    id: 'activity',
    icon: EIconName.Activity,
  };
  public static readonly CONTACT: ISection = {
    id: 'contact',
    icon: EIconName.Mail,
  };
}
