import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import keystatic from '@keystatic/astro';
import { mediaOverviewRedirect, projectOverviewRedirect } from './src/editor/routes';
export default defineConfig({
    output: 'static',
    outDir: './site',
    build: { format: 'preserve' },
    devToolbar: { enabled: false },
    // The Reader imports the shared schema, including JSX field components.
    // React compiles those server imports; public pages hydrate no React components.
    integrations: [react(), ...(process.env.PORTFOLIO_EDITOR === '1' ? [keystatic(), {
        name: 'local-project-preview',
        hooks: {
            'astro:config:setup': ({ injectRoute, updateConfig }) => {
                injectRoute({ pattern: '/api/editor-media', entrypoint: './src/editor/media-endpoint.ts', prerender: false });
                injectRoute({ pattern: '/api/editor-projects', entrypoint: './src/editor/project-endpoint.ts', prerender: false });
                updateConfig({ vite: { plugins: [{
                    name: 'retired-media-list',
                    configureServer(server) {
                        server.middlewares.use((request, response, next) => {
                            const redirect = mediaOverviewRedirect(request.url, 'http://127.0.0.1') || projectOverviewRedirect(request.url, 'http://127.0.0.1');
                            if (!redirect) return next();
                            response.statusCode = 302;
                            response.setHeader('Location', redirect);
                            response.end();
                        });
                    },
                }] } });
            },
            'astro:route:setup': ({ route }) => {
                // Newly added and deleted projects must work without restarting dev.
                if (route.component.replaceAll('\\', '/').endsWith('projects/[id].astro')) {
                    route.prerender = false;
                }
            },
        },
    }] : [])],
    server: { host: '127.0.0.1', port: 8080 },
});
