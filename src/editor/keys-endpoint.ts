import { reader } from '../lib/content';
import type { EditorKeys } from './auto-key';

// Local editor only: the IDs that are in use, so new ones made from a title do not collide (src/editor/auto-key.tsx).
// Projects are read one by one; an incomplete one still counts with its own ID.
export async function GET() {
  try {
    const [projects, media, ui] = await Promise.all([reader.collections.projects.list(), reader.collections.media.list(), reader.singletons.interface.read()]);
    const keys: EditorKeys = { projects, media, achievements: (ui?.achievements || []).map(a => a.id), sections: {} };
    await Promise.all(projects.map(async id => {
      try {
        const p = await reader.collections.projects.read(id);
        keys.sections[id] = (p?.sections || []).map(s => s.key);
        if (p?.badge?.discriminant && p.badge.value.id) keys.achievements.push(p.badge.value.id);
      } catch { /* incomplete project */ }
    }));
    return Response.json(keys, { headers: { 'Cache-Control': 'no-store' } });
  } catch {
    return Response.json({ error: 'Kennungen konnten nicht geladen werden.' }, { status: 500 });
  }
}
