import { reader } from '../lib/content';
import { mediaPreviews } from '../lib/media-preview';

// Injected by the dev-only integration, never included in the production routes.
export async function GET() {
  try {
    return Response.json(mediaPreviews(await reader.collections.media.all()), {
      headers: { 'Cache-Control': 'no-store' },
    });
  } catch {
    return Response.json({ error: 'Medien konnten nicht geladen werden.' }, { status: 500 });
  }
}
