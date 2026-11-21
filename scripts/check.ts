import { loadContent } from '../src/lib/content';
const content = await loadContent();
for (const warning of content.warnings)
    console.warn('Hinweis: ' + warning);
console.log(`${content.projects.length} Projekte, ${Object.keys(content.media).length} Medien geprüft.`);
