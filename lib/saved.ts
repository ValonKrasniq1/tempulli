/* Lajmet e ruajtura: ruhen vetem ne browser-in e lexuesit (localStorage), pa server. */
export const SAVED_KEY = "tempulli-saved";
export const SAVED_EVENT = "tp-saved-change";

export function getSaved(): number[] {
  try {
    const v = JSON.parse(localStorage.getItem(SAVED_KEY) || "[]");
    return Array.isArray(v) ? v.filter((x): x is number => typeof x === "number") : [];
  } catch {
    return [];
  }
}

export function setSaved(ids: number[]) {
  try {
    localStorage.setItem(SAVED_KEY, JSON.stringify(ids));
    window.dispatchEvent(new Event(SAVED_EVENT));
  } catch {}
}

export function toggleSaved(id: number): boolean {
  const ids = getSaved();
  const next = ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id];
  setSaved(next);
  return next.includes(id);
}
