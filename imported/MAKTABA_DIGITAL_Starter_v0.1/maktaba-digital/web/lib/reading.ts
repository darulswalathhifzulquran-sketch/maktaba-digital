export type ReadingEntry = { volume: string; title: string; page: number; total: number; updated: number; bookmarks: number[]; notes: Record<string,string> };
export const READING_KEY = "maktaba-reading-v1";
export function readingEntries(): Record<string,ReadingEntry> { try { return JSON.parse(localStorage.getItem(READING_KEY) || "{}"); } catch { return {}; } }
export function saveReading(entry: ReadingEntry) { try { const all=readingEntries(); all[entry.volume]=entry; localStorage.setItem(READING_KEY,JSON.stringify(all)); } catch { /* storage may be disabled */ } }
