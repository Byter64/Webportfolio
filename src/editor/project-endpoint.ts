import { reader } from '../lib/content';
import { mediaPreviews } from '../lib/media-preview';

// Local editor only. The response is derived from the same project and media files as the site.
export async function GET() {
  try {
    const [projects, media] = await Promise.all([reader.collections.projects.all(), reader.collections.media.all()]);
    const images = new Map(mediaPreviews(media).map(item => [item.id, item]));
    const items = projects.map(({slug,entry}) => ({
      id:slug, name:entry.name||slug, order:entry.order, hidden:entry.hidden,
      cover:images.get(entry.cover)?.url||'',
      alt:images.get(entry.cover)?.alt||entry.name||slug,
    })).sort((a,b)=>a.order-b.order||a.id.localeCompare(b.id,'de'));
    return Response.json(items,{headers:{'Cache-Control':'no-store'}});
  } catch {
    return Response.json({error:'Projekte konnten nicht geladen werden.'},{status:500});
  }
}
