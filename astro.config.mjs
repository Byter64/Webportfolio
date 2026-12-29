import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import keystatic from '@keystatic/astro';
import path from 'node:path';
import { mediaOverviewRedirect, projectOverviewRedirect } from './src/editor/routes';
import { createHistory } from './src/editor/history';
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
                injectRoute({ pattern: '/api/editor-keys', entrypoint: './src/editor/keys-endpoint.ts', prerender: false });
                injectRoute({ pattern: '/api/editor-projects', entrypoint: './src/editor/project-endpoint.ts', prerender: false });
                updateConfig({ vite: { plugins: [{
                    name: 'editor-history',
                    configureServer(server) {
                        // Ctrl+Z / Ctrl+Y in the editor: Keystatic's page takes no Astro page scripts, so the script tag is
                        // appended to the HTML of the /keystatic pages here
                        server.middlewares.use((request, response, next) => {
                            if (!/^\/keystatic(\/|\?|$)/.test(request.url || '')) return next();
                            let html = false;
                            const writeHead = response.writeHead;
                            response.writeHead = function (status, ...rest) {
                                const headers = rest.find(item => item && typeof item === 'object' && !Array.isArray(item));
                                for (const key of Object.keys(headers || {})) {
                                    if (key.toLowerCase() === 'content-type' && String(headers[key]).includes('text/html')) html = true;
                                    if (key.toLowerCase() === 'content-length') delete headers[key];
                                }
                                if (String(this.getHeader('content-type') || '').includes('text/html')) html = true;
                                if (html) this.removeHeader('content-length');
                                return writeHead.call(this, status, ...rest);
                            };
                            const end = response.end;
                            response.end = function (chunk, ...rest) {
                                if (!html && !this.headersSent && String(this.getHeader('content-type') || '').includes('text/html')) {
                                    html = true;
                                    this.removeHeader('content-length');
                                }
                                if (html) {
                                    if (typeof chunk === 'function') { rest.unshift(chunk); chunk = undefined; }
                                    if (chunk != null) this.write(chunk, ...rest.filter(item => typeof item === 'string'));
                                    chunk = '<script type="module" src="/src/editor/history-client.js"></script>';
                                    rest = rest.filter(item => typeof item === 'function');
                                }
                                return end.call(this, chunk, ...rest);
                            };
                            next();
                        });
                        // every saved change in content/ and public/assets becomes an undo step
                        const history = createHistory({ root: process.cwd(), dirs: ['content', 'public/assets'], store: '.astro/editor-history' });
                        let timer = null, liveTimer = null;
                        // full paths: with relative ones Vite does not recognise new files as part of public/ and answers
                        // 404 for a newly added medium until the server is restarted
                        server.watcher.add(['content', 'public/assets'].map(dir => path.resolve(dir)));
                        server.watcher.on('all', (_event, file) => {
                            const rel = path.relative(process.cwd(), file).replaceAll('\\', '/');
                            if (!/^(content|public\/assets)\//.test(rel)) return;
                            clearTimeout(timer);
                            timer = setTimeout(() => { try { history.capture(); } catch (error) { console.error('[editor-history]', error); } }, 700);
                            // live preview: once a save has finished writing its files, open pages of the site reload
                            // themselves (src/scripts/live-reload.js); Astro does not follow content files on its own
                            clearTimeout(liveTimer);
                            liveTimer = setTimeout(() => server.ws.send({ type: 'custom', event: 'portfolio:content-saved', data: { file: rel } }), 250);
                        });
                        server.middlewares.use('/api/editor-history', (request, response) => {
                            const send = (status, body) => {
                                response.statusCode = status;
                                response.setHeader('Content-Type', 'application/json; charset=utf-8');
                                response.setHeader('Cache-Control', 'no-store');
                                response.end(JSON.stringify(body));
                            };
                            const step = (request.url || '/').split('?')[0].replace(/\/$/, '');
                            if (request.method === 'GET' && step === '') return send(200, history.state());
                            if (request.method !== 'POST' || !['/undo', '/redo'].includes(step)) return send(404, { error: 'not found' });
                            // only the editor page itself may change files
                            const origin = request.headers.origin;
                            if (origin && new URL(origin).host !== request.headers.host) return send(403, { error: 'forbidden' });
                            clearTimeout(timer);
                            try {
                                const done = step === '/undo' ? history.undo() : history.redo();
                                send(200, { done, state: history.state() });
                            } catch (error) {
                                console.error('[editor-history]', error);
                                send(500, { error: String(error) });
                            }
                        });
                    },
                }, {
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
