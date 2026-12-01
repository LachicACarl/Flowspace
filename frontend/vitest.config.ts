import {mergeConfig,defineConfig} from 'vitest/config';
import viteConfig from './vite.config';

export default mergeConfig(viteConfig,defineConfig({test:{environment:'jsdom',setupFiles:['./vitest.setup.ts'],restoreMocks:true,clearMocks:true,exclude:['e2e/**','node_modules/**','dist/**','test-results/**','playwright-report/**']}}));
