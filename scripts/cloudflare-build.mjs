import { cleanBuildOutputDir, writeAssets, writeRootConfig, writeWorkerConfig } from '@cloudflare/build-output-utils';
import config from '../cloudflare.config.ts';

const root = process.cwd();
await cleanBuildOutputDir(root);
await writeRootConfig(root, { accountId: config.accountId }, { isPreview: false, mode: 'production' });
await writeWorkerConfig({ root, config: config.worker });
await writeAssets({ root, sourceDirectory: 'dist/open-profiler/browser' });
