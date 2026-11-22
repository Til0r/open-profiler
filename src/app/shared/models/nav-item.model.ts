import { EIconName } from '@open-profiler/constants/icon-name.constant';

export interface INavItem {
  /** Id of the section element the link scrolls to. */
  id: string;
  label: string;
  /** Icon drawn in the menu button for the section. */
  icon: EIconName;
}
