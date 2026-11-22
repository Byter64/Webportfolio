import {mediaFormat} from './media-file';
// Derived editor data. No additional content files or thumbnail copies.
export type MediaPreview = {
  id: string;
  name?: string;
  kind: 'image' | 'video' | 'pdf';
  url: string;
  alt: string;
};

export function publicAssetUrl(value: unknown): string {
  if (typeof value !== 'string') return '';
  const url = value.replaceAll('\\', '/').replace(/^public\//, '/');
  if (!url.startsWith('/assets/') || /[?#\u0000-\u001f]/.test(url)) return '';
  try {
    // Reject traversal, including encoded segments, without rejecting spaces in names.
    if (decodeURIComponent(url).split('/').some(part => part === '..' || part === '.')) return '';
  } catch { return ''; }
  return url;
}

export function mediaPreviews(entries: { slug: string; entry: any }[]): MediaPreview[] {
  return entries.map(({slug, entry}) => ({
    id: slug,
    name: typeof entry.key === 'string' ? entry.key : entry.key?.name || slug,
    kind: mediaFormat(entry.file?.value)?.kind ?? 'image',
    url: publicAssetUrl(entry.file?.value),
    alt: entry.alt?.de?.trim() || entry.alt?.en?.trim() || slug,
  })).sort((a,b) => a.id.localeCompare(b.id, 'de'));
}
