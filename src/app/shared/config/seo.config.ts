import { ELocale } from '@open-profiler/constants/locale.constant';
import { ISeoConfig } from '@open-profiler/models/seo.model';
import seoEn from '@open-profiler/outer-config/seo.config.json';
import seoIt from '@open-profiler/outer-config/seo.config.it.json';

/** Title, description and sharing image per language, from `config/seo.config*.json`. */
export const seoConfigs: Readonly<Record<ELocale, ISeoConfig>> = {
  [ELocale.En]: seoEn,
  [ELocale.It]: seoIt,
};
