export const MEDIA_OVERVIEW = '/keystatic/singleton/mediaLibrary';
export const PROJECT_OVERVIEW = '/keystatic/singleton/projectLibrary';

/** Retire only the old list, retaining create and individual editing routes. */
export function mediaOverviewRedirect(value: string | null | undefined, base: string): string | null {
  if (!value) return null;
  try {
    const current = new URL(base);
    const target = new URL(value, current);
    return target.origin === current.origin && target.pathname.replace(/\/+$/, '') === '/keystatic/collection/media'
      ? MEDIA_OVERVIEW : null;
  } catch { return null; }
}

export function projectOverviewRedirect(value: string | null | undefined, base: string): string | null {
  if (!value) return null;
  try {
    const current = new URL(base);
    const target = new URL(value, current);
    return target.origin === current.origin && target.pathname.replace(/\/+$/, '') === '/keystatic/collection/projects'
      ? PROJECT_OVERVIEW : null;
  } catch { return null; }
}
