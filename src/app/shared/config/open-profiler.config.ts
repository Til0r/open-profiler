import { ELocale } from '@open-profiler/constants/locale.constant';
import { OpenProfilerModel } from '@open-profiler/models/open-profiler.model';
import openProfiler from '@open-profiler/outer-config/open-profiler.config.json';
import openProfilerIt from '@open-profiler/outer-config/open-profiler.config.it.json';

/** The default-language content. */
export const openProfilerConfig: Partial<OpenProfilerModel> = openProfiler;

/**
 * The content per language. Each file has the same structure; only the texts are translated, and
 * a test checks that nothing else drifts apart (dates, links, icons, colors).
 */
export const openProfilerConfigs: Readonly<Record<ELocale, Partial<OpenProfilerModel>>> = {
  [ELocale.En]: openProfilerConfig,
  [ELocale.It]: openProfilerIt,
};
