export type MediaKind = 'image' | 'video' | 'pdf';
const formats: Record<string, {kind:MediaKind; mime:string}> = {
  jpg:{kind:'image',mime:'image/jpeg'}, jpeg:{kind:'image',mime:'image/jpeg'},
  png:{kind:'image',mime:'image/png'}, webp:{kind:'image',mime:'image/webp'},
  gif:{kind:'image',mime:'image/gif'}, avif:{kind:'image',mime:'image/avif'}, svg:{kind:'image',mime:'image/svg+xml'},
  mp4:{kind:'video',mime:'video/mp4'}, webm:{kind:'video',mime:'video/webm'}, pdf:{kind:'pdf',mime:'application/pdf'},
};
export function mediaFormat(filename: string | null | undefined) {
  const extension=filename?.replaceAll('\\','/').split('/').pop()?.split('.').pop()?.toLowerCase();
  return extension ? formats[extension] ?? null : null;
}
export const mediaTypeLabel = (kind:MediaKind) => ({image:'Bild',video:'Video',pdf:'PDF'}[kind]);
export const unsupportedMedia = 'Bitte ein Bild (JPG, PNG, WebP, GIF, AVIF, SVG), Video (MP4, WebM) oder PDF auswählen.';
