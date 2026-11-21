import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import keystatic from '@keystatic/astro';
export default defineConfig({
    output: 'static',
    outDir: './site',
    build: { format: 'preserve' },
    devToolbar: { enabled: false },
    integrations: process.env.PORTFOLIO_EDITOR === '1' ? [react(), keystatic(), {
        name: 'local-project-preview',
        hooks: {
            'astro:route:setup': ({ route }) => {
                // Newly added and deleted projects must work without restarting dev.
                if (route.component.replaceAll('\\', '/').endsWith('projects/[id].astro')) {
                    route.prerender = false;
                }
            },
        },
    }] : [],
    server: { host: '127.0.0.1', port: 8080 },
});
