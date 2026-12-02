import { reader } from '../lib/content';
import { mediaPreviews } from '../lib/media-preview';

// Local editor only. The response is derived from the same project and media files as the site.
// Projects are read one by one: one that is incomplete (e.g. no cover yet, or an invalid ID) is still listed,
// marked as faulty, so it can be opened and fixed instead of hiding every other project.
export async function GET() {
  try {
    const [slugs, media] = await Promise.all([reader.collections.projects.list(), reader.collections.media.all()]);
    const images = new Map(mediaPreviews(media).map(item => [item.id, item]));
    const items = await Promise.all(slugs.map(async slug => {
      try {
        const entry = await reader.collections.projects.read(slug);
        if (!entry) throw new Error('missing');
        return { id:slug, name:entry.name||slug, order:entry.order, hidden:entry.hidden,
          cover:images.get(entry.cover)?.url||'', alt:images.get(entry.cover)?.alt||entry.name||slug };
      } catch {
        return { id:slug, name:slug + ' (unvollständig: bitte öffnen und Pflichtfelder ergänzen)', order:-1, hidden:true, cover:'', alt:slug, broken:true };
      }
    }));
    items.sort((a,b)=>a.order-b.order||a.id.localeCompare(b.id,'de'));
    return Response.json(items,{headers:{'Cache-Control':'no-store'}});
  } catch {
    return Response.json({error:'Projekte konnten nicht geladen werden.'},{status:500});
  }
}
