import { EIconName } from './icon-name.constant';

export interface ISection {
  readonly id: string;
  readonly label: string;
  /** Icon shown for the section in the top menu. */
  readonly icon: EIconName;
}

/** Page sections: the `id` is the anchor target for the nav menu. */
export class SectionConstant {
  public static readonly ABOUT: ISection = { id: 'about', label: 'About', icon: EIconName.User };
  public static readonly EDUCATION: ISection = {
    id: 'education',
    label: 'Education',
    icon: EIconName.GraduationCap,
  };
  public static readonly SKILLS: ISection = { id: 'skills', label: 'Skills', icon: EIconName.Code };
  public static readonly EXPERIENCE: ISection = {
    id: 'experience',
    label: 'Experience',
    icon: EIconName.Briefcase,
  };
  public static readonly PROJECTS: ISection = {
    id: 'projects',
    label: 'Projects',
    icon: EIconName.Layers,
  };
  public static readonly ACTIVITY: ISection = {
    id: 'activity',
    label: 'Activity',
    icon: EIconName.Activity,
  };
  public static readonly CONTACT: ISection = {
    id: 'contact',
    label: 'Contact',
    icon: EIconName.Mail,
  };
}
