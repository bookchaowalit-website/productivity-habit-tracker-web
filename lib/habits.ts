// Habit patchbay: dates, streaks, lane edits and the browser-local store. Pure apart from the two stores at the end.
import { browserStorage, createLocalStore } from "@/lib/local-store";

/** A day the sample history ticked, not the person. Saved as 1, so one write carries the tick and whose it is. */
export const SAMPLE = 1;
export type Checks = Record<string, boolean | typeof SAMPLE>;
export type Habit = { id: string; name: string; checks: Checks };

export const STORAGE_KEY = "habit-tracker-v2";
export const WINDOW_DAYS = 14;
export const SEED_HABITS: Habit[] = [
  { id: "move", name: "Move for 20 min", checks: {} },
  { id: "read", name: "Read before bed", checks: {} },
  { id: "focus", name: "One deep-work block", checks: {} },
];

/** Local calendar day as YYYY-MM-DD. */
export function dateKey(date: Date): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function fromKey(key: string): Date {
  const [year, month, day] = key.split("-").map(Number);
  return new Date(year, month - 1, day);
}

function shift(key: string, days: number): string {
  const date = fromKey(key);
  date.setDate(date.getDate() + days);
  return dateKey(date);
}

/** The last `count` days ending today, oldest first. */
export function daysBack(count: number, today: string): string[] {
  return Array.from({ length: count }, (_, index) => shift(today, index - count + 1));
}

/**
 * Consecutive checked days ending today. An unchecked today does not break the streak yet: the day is not over,
 * so counting starts from yesterday.
 */
export function currentStreak(checks: Checks, today: string): number {
  let day = checks[today] ? today : shift(today, -1);
  let total = 0;
  while (checks[day] && total < 3650) {
    total += 1;
    day = shift(day, -1);
  }
  return total;
}

export function completedOn(habits: Habit[], day: string): number {
  return habits.filter((habit) => habit.checks[day]).length;
}

export function signalsIn(habits: Habit[], days: string[]): number {
  return habits.reduce((total, habit) => total + days.filter((day) => habit.checks[day]).length, 0);
}

/** Ticks or unticks a day for the person. A tick on a sample day makes that day theirs. */
export function setCheck(habits: Habit[], id: string, day: string, done: boolean): Habit[] {
  return habits.map((habit) => {
    if (habit.id !== id || (done ? habit.checks[day] === true : !habit.checks[day])) return habit;
    const checks = { ...habit.checks };
    if (done) checks[day] = true;
    else delete checks[day];
    return { ...habit, checks };
  });
}

/** Longest habit name the composer and rename field accept. */
export const NAME_MAX = 60;

/** True when another habit (not `exceptId`) already has this name, ignoring case and outer spaces. */
export function hasHabitNamed(habits: Habit[], name: string, exceptId?: string): boolean {
  const clean = name.trim().toLocaleLowerCase();
  return habits.some((habit) => habit.id !== exceptId && habit.name.trim().toLocaleLowerCase() === clean);
}

/** Adds a lane; a blank or duplicate name changes nothing (same array back). */
export function addHabit(habits: Habit[], name: string, id: string): Habit[] {
  const clean = name.trim().slice(0, NAME_MAX);
  return clean && !hasHabitNamed(habits, clean) ? [...habits, { id, name: clean, checks: {} }] : habits;
}

/** Renames a lane and keeps its check-ins; a blank, duplicate or unchanged name changes nothing (same array back). */
export function renameHabit(habits: Habit[], id: string, name: string): Habit[] {
  const clean = name.trim().slice(0, NAME_MAX);
  const habit = habits.find((entry) => entry.id === id);
  if (!habit || !clean || clean === habit.name || hasHabitNamed(habits, clean, id)) return habits;
  return habits.map((entry) => (entry.id === id ? { ...entry, name: clean } : entry));
}

export function removeHabit(habits: Habit[], id: string): Habit[] {
  return habits.filter((habit) => habit.id !== id);
}

const KEY = /^\d{4}-\d{2}-\d{2}$/;

function toHabit(value: unknown): Habit | null {
  if (typeof value !== "object" || value === null) return null;
  const entry = value as Record<string, unknown>;
  if (typeof entry.id !== "string" || typeof entry.name !== "string") return null;
  const checks: Checks = {};
  if (typeof entry.checks === "object" && entry.checks !== null) {
    for (const [day, done] of Object.entries(entry.checks)) if (KEY.test(day) && (done === true || done === SAMPLE)) checks[day] = done;
  }
  return { id: entry.id, name: entry.name, checks };
}

/** Saved lanes, or null when nothing usable is saved; bad lanes are dropped and bad check keys ignored. */
export function parseHabits(raw: string | null): Habit[] | null {
  if (!raw) return null;
  try {
    const value: unknown = JSON.parse(raw);
    return Array.isArray(value) ? value.map(toHabit).filter((habit): habit is Habit => habit !== null) : null;
  } catch {
    return null;
  }
}

export const habitStore = createLocalStore<Habit[]>({
  key: STORAGE_KEY,
  fallback: SEED_HABITS,
  parse: parseHabits,
  serialize: (habits) => JSON.stringify(habits),
  getStorage: browserStorage,
});

/**
 * Today's key for useSyncExternalStore. The server (and the static build) has no "today" for the visitor, so its
 * snapshot is "" and the grid renders after hydration, avoiding a build-date vs visit-date mismatch.
 */
export const todayStore = {
  getSnapshot: () => dateKey(new Date()),
  getServerSnapshot: () => "",
  subscribe: (listener: () => void) => {
    const timer = setInterval(listener, 60_000);
    return () => clearInterval(timer);
  },
};

/** `name`, or `name (2)`, `name (3)` … : the first that no habit in the list uses yet (ignoring case). */
export function uniqueName(habits: Habit[], name: string): string {
  if (!hasHabitNamed(habits, name)) return name;
  for (let n = 2; ; n += 1) {
    const suffix = ` (${n})`;
    const candidate = `${name.slice(0, Math.max(1, NAME_MAX - suffix.length)).trimEnd()}${suffix}`;
    if (!hasHabitNamed(habits, candidate)) return candidate;
  }
}

/**
 * Put a removed lane back before its old neighbour (or at the end when the neighbour is gone); never twice. If a habit
 * with the same name was added meanwhile (another tab), the restored one keeps its history under "name (2)".
 */
export function restoreHabit(habits: Habit[], removed: Habit, beforeId: string | null, afterId: string | null = null, index?: number): Habit[] {
  if (habits.some((entry) => entry.id === removed.id)) return habits;
  const name = uniqueName(habits, removed.name);
  const habit = name === removed.name ? removed : { ...removed, name };
  // Before the old next row; else right after the old previous row (so rows added since stay after it); else at its
  // old index (a lone row comes back before rows added since); else at the end.
  const before = beforeId ? habits.findIndex((entry) => entry.id === beforeId) : -1;
  const after = before < 0 && afterId ? habits.findIndex((entry) => entry.id === afterId) : -1;
  const fallback = index === undefined ? habits.length : Math.min(Math.max(index, 0), habits.length);
  const at = before >= 0 ? before : after >= 0 ? after + 1 : fallback;
  return [...habits.slice(0, at), habit, ...habits.slice(at)];
}

/** "Saturday, 14 November" for a day key, in the visitor's own calendar. */
export function longDay(key: string): string {
  return fromKey(key).toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" });
}

/** Short pieces for a day cell: weekday letter(s) and day of month. */
export function dayParts(key: string): { weekday: string; day: number } {
  const date = fromKey(key);
  return { weekday: date.toLocaleDateString("en-GB", { weekday: "short" }), day: date.getDate() };
}

/**
 * How deep a checked day sits in its run, for the graded tint in the 14-day grid: 1 for the first day of a run, up to
 * `cap` for the fourth day in a row and after. 0 when the day is not checked.
 */
export function runDepth(checks: Checks, day: string, cap = 4): number {
  let depth = 0;
  let cursor = day;
  while (checks[cursor] && depth < cap) {
    depth += 1;
    cursor = shift(cursor, -1);
  }
  return depth;
}

export function streakLabel(days: number): string {
  return days === 0 ? "No streak yet" : `${days}-day streak`;
}

/**
 * Sample history for a first look: kept in the same habit list as real check-ins, each day marked SAMPLE, so Clear
 * sample takes back only those. Offered only while no habit has a single check-in.
 */
// One row per lane (repeating), oldest day first, ending yesterday: today stays the visitor's own to tick.
const SAMPLE_PATTERNS = ["1101111011111", "1010110110111", "0110011101101"];

export function hasHistory(habits: Habit[]): boolean {
  return habits.some((habit) => Object.keys(habit.checks).length > 0);
}

export function hasSample(habits: Habit[]): boolean {
  return habits.some((habit) => Object.values(habit.checks).includes(SAMPLE));
}

/** Ticks the sample days on every lane; a list with real check-ins is left alone (same array back). */
export function addSampleHistory(habits: Habit[], today: string): Habit[] {
  if (hasHistory(habits)) return habits;
  const window = daysBack(SAMPLE_PATTERNS[0].length + 1, today).slice(0, -1);
  return habits.map((habit, index) => {
    const pattern = SAMPLE_PATTERNS[index % SAMPLE_PATTERNS.length];
    return { ...habit, checks: Object.fromEntries(window.filter((_, day) => pattern[day] === "1").map((day) => [day, SAMPLE])) };
  });
}

/** Removes only the sample days; every check-in the person made stays. */
export function clearSampleHistory(habits: Habit[]): Habit[] {
  return habits.map((habit) => ({ ...habit, checks: Object.fromEntries(Object.entries(habit.checks).filter(([, done]) => done !== SAMPLE)) }));
}

/** Until 2026-12-30 the sample days were listed in this separate record. */
export const OLD_SAMPLE_KEY = "habit-tracker-sample-v1";

/** Marks the days an old record lists as sample; bad entries and days no longer ticked are ignored. */
export function markOldSample(habits: Habit[], raw: string): Habit[] {
  let record: unknown;
  try {
    record = JSON.parse(raw);
  } catch {
    return habits;
  }
  if (typeof record !== "object" || record === null) return habits;
  const marks = new Map<string, unknown>(Object.entries(record));
  return habits.map((habit) => {
    const days = marks.get(habit.id);
    if (!Array.isArray(days)) return habit;
    return { ...habit, checks: Object.fromEntries(Object.entries(habit.checks).map(([day, done]) => [day, done && days.includes(day) ? SAMPLE : done])) };
  });
}

/** The old record, or null when there is none left to move. */
function oldSample(): string | null {
  try {
    const raw = window.localStorage.getItem(OLD_SAMPLE_KEY);
    return raw === MOVED ? null : raw;
  } catch {
    return null; // Storage is blocked: there is no saved record to move.
  }
}

/** What a moved record becomes: a tab still on the old version reads it and forgets the days it remembers. */
const MOVED = "{}";

function retireOldSample(): void {
  try {
    window.localStorage.setItem(OLD_SAMPLE_KEY, MOVED);
  } catch {
    window.localStorage.removeItem(OLD_SAMPLE_KEY);
  }
}

/** The record already marked in a list this browser would not save, so days the person ticks since stay theirs. */
let marked: { raw: string; list: Habit[] } | null = null;

/** Every change to the saved habits. An old record is moved in first and retired once the list with its marks is saved. */
export function updateHabits(change: (habits: Habit[]) => Habit[]): boolean {
  const raw = oldSample();
  const saved = habitStore.update((habits) => {
    const known = marked !== null && marked.raw === raw && marked.list === habits;
    return change(raw === null || known ? habits : markOldSample(habits, raw));
  });
  marked = raw === null || saved ? null : { raw, list: habitStore.getSnapshot() };
  if (raw !== null && saved) retireOldSample();
  return saved;
}

/** Moves an old record without waiting for a change: on opening, and when a tab on the old version adds a sample. */
export function moveOldSample(): void {
  const raw = oldSample();
  // Nothing to mark yet: the old tab's list may still be on its way. The next change retires a record that fits nothing.
  if (raw !== null && hasSample(markOldSample(habitStore.getSnapshot(), raw))) updateHabits((habits) => habits);
}
