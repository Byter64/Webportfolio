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
// Uploads are copied into the repository (public/assets/media/<Kennung>/). GitHub refuses files over 100 MB, so a
// bigger one could be saved here but never pushed.
export const maxMediaBytes = 95 * 1024 * 1024;
export const mediaTooLarge = (bytes: number) => `Die Datei ist ${Math.ceil(bytes / 1024 / 1024)} MB groß. Erlaubt sind höchstens 95 MB, weil GitHub größere Dateien ablehnt. Bitte verkleinere sie vorher.`;
// the extension as Keystatic expects it, without the dot (it writes value.<extension>)
export const fileExtension = (filename: string) => /\.([^.]+)$/.exec(filename)?.[1] ?? '';
export const unsupportedMedia = 'Bitte ein Bild (JPG, PNG, WebP, GIF, AVIF, SVG), Video (MP4, WebM) oder PDF auswählen.';
