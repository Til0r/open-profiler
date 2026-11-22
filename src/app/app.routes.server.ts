import { RenderMode, ServerRoute } from '@angular/ssr';

/** The site is a single page, so every path is prerendered to static HTML at build time. */
export const serverRoutes: ServerRoute[] = [{ path: '**', renderMode: RenderMode.Prerender }];
