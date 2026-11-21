export const sanitize = value => ({
    explored: [...new Set(Array.isArray(value?.explored) ? value.explored.filter(x => typeof x === 'string') : [])],
    ach: [...new Set(Array.isArray(value?.ach) ? value.ach.filter(x => typeof x === 'string') : [])],
});
export function evaluate(value, manifest) {
    const state = sanitize(value), explored = state.explored.filter(id => manifest.projects.includes(id));
    const unlocked = manifest.achievements.filter(a => a.project ? explored.includes(a.project) : a.id === 'boot' ? explored.length > 0 : a.id === 'all' ? manifest.projects.length > 0 && explored.length === manifest.projects.length : state.ach.includes(a.id)).map(a => a.id);
    return { explored, unlocked, count: explored.length, total: manifest.projects.length, percent: manifest.projects.length ? explored.length / manifest.projects.length * 100 : 0, xp: explored.length * 100 + unlocked.length * 50 };
}
export function readProgress(storage) {
    try {
        return sanitize(JSON.parse(storage.getItem('ys-progress-v2') ?? storage.getItem('ys-progress-v1') ?? '{}'));
    }
    catch {
        return sanitize(null);
    }
}
