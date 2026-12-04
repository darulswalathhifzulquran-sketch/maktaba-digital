export type ReadingEntry = { volume: string; title: string; page: number; total: number; updated: number; hidden?: boolean; bookmarks: number[]; notes: Record<string,string> };
export const READING_KEY = "maktaba-reading-v1";
export function readingEntries(): Record<string,ReadingEntry> { try { return JSON.parse(localStorage.getItem(READING_KEY) || "{}"); } catch { return {}; } }
export function saveReading(entry: ReadingEntry) { try { const all=readingEntries(); all[entry.volume]=entry; localStorage.setItem(READING_KEY,JSON.stringify(all)); } catch { /* storage may be disabled */ } }

export function hideReading(volume:string){try{const all=readingEntries();if(all[volume]){all[volume].hidden=true;localStorage.setItem(READING_KEY,JSON.stringify(all));}}catch{}}
export function hiddenRecent():number[]{try{return JSON.parse(localStorage.getItem("maktaba-hidden-recent")||"[]");}catch{return [];}}
export function hideRecent(id:number){try{localStorage.setItem("maktaba-hidden-recent",JSON.stringify([...new Set([...hiddenRecent(),id])]));}catch{}}
export function restoreRecent(){try{localStorage.removeItem("maktaba-hidden-recent");}catch{}}
