// @vitest-environment happy-dom
import { act } from "react";
import { createRoot, type Root } from "react-dom/client";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import Home from "@/app/page";
import { SAMPLE_KEY, SEED_HABITS, STORAGE_KEY, dateKey, daysBack, habitStore, sampleStore } from "@/lib/habits";

// Mounted tests for habits on the App shell: Today ticks, the 14-day grid, composer, remove, undo and focus.
(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

let root: Root;
let host: HTMLDivElement;
const TODAY = dateKey(new Date());
const YESTERDAY = daysBack(2, TODAY)[0];
const $ = <T extends Element = HTMLElement>(selector: string, scope: ParentNode = host) => scope.querySelector(selector) as T | null;
const button = (text: string, scope: ParentNode = host) => [...scope.querySelectorAll("button")].find((b) => b.textContent?.trim().startsWith(text)) as HTMLButtonElement;
const rowNames = () => [...host.querySelectorAll(".as-row-habit h3")].map((h) => h.textContent);
const saved = () => JSON.parse(localStorage.getItem(STORAGE_KEY)!);
const press = (el: Element, detail = 0) => act(() => { el.dispatchEvent(new MouseEvent("click", { bubbles: true, detail })); });
function type(el: HTMLInputElement, value: string) {
  act(() => {
    Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")!.set!.call(el, value);
    el.dispatchEvent(new Event("input", { bubbles: true }));
  });
}

beforeEach(() => {
  // The store keeps its last value in memory: reset it, then clear what that wrote.
  habitStore.update(() => SEED_HABITS);
  sampleStore.update(() => null);
  localStorage.clear();
  host = document.createElement("div");
  document.body.append(host);
  root = createRoot(host);
  act(() => root.render(<Home />));
});
afterEach(() => {
  act(() => root.unmount());
  host.remove();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("today", () => {
  it("ticking a habit updates the summary card, the streak and storage; ticking all shows All done", () => {
    expect(host.textContent).toContain("0 of 3done today");
    act(() => { $<HTMLInputElement>('[aria-label="Done today: Move for 20 min"]')!.click(); });
    expect(host.textContent).toContain("1 of 3done today");
    expect(host.textContent).toContain("1-day streak");
    expect(saved()[0].checks[TODAY]).toBe(true);
    expect($('[role="progressbar"]')!.getAttribute("aria-valuenow")).toBe("33");
    for (const name of ["Read before bed", "One deep-work block"]) act(() => { $<HTMLInputElement>(`[aria-label="Done today: ${name}"]`)!.click(); });
    expect(host.textContent).toContain("All done");
    act(() => { $<HTMLInputElement>('[aria-label="Done today: Read before bed"]')!.click(); });
    expect(host.textContent).toContain("1 to go");
  });
});

describe("sample history", () => {
  it("is offered only with no check-ins, fills the same saved list with a labelled sample, and Clear sample takes only it out", () => {
    press(button("Try with sample history"));
    expect(button("Try with sample history")).toBeUndefined();
    expect($(".ht-sample")!.textContent).toContain("Sample history — clear it any time");
    expect(host.textContent).toContain("5-day streak");
    // Stored the same way as real check-ins, never on today.
    expect(Object.keys(saved()[0].checks)).toHaveLength(11);
    expect(saved()[0].checks[TODAY]).toBeUndefined();
    expect(saved()[0].checks[YESTERDAY]).toBe(true);
    expect(JSON.parse(localStorage.getItem(SAMPLE_KEY)!).move).toHaveLength(11);
    // A real tick made after the sample stays when the sample is cleared.
    act(() => { $<HTMLInputElement>('[aria-label="Done today: Move for 20 min"]')!.click(); });
    press(button("Clear sample"));
    expect($(".ht-sample")).toBeNull();
    expect(saved()[0].checks).toEqual({ [TODAY]: true });
    expect(saved()[1].checks).toEqual({});
    expect($('[role="status"]')!.textContent).toBe("Cleared the sample history.");
    // Real check-ins exist now, so the sample is not offered again.
    expect(button("Try with sample history")).toBeUndefined();
  });
});

describe("sample history", () => {
  it("is offered only with no check-ins, fills the same saved list with a labelled sample, and Clear sample takes only it out", () => {
    press(button("Try with sample history"));
    expect(button("Try with sample history")).toBeUndefined();
    expect($(".ht-sample")!.textContent).toContain("Sample history — clear it any time");
    expect(host.textContent).toContain("5-day streak");
    // Stored the same way as real check-ins, never on today.
    expect(Object.keys(saved()[0].checks)).toHaveLength(11);
    expect(saved()[0].checks[TODAY]).toBeUndefined();
    expect(saved()[0].checks[YESTERDAY]).toBe(true);
    expect(JSON.parse(localStorage.getItem(SAMPLE_KEY)!).move).toHaveLength(11);
    // A real tick made after the sample stays when the sample is cleared.
    act(() => { $<HTMLInputElement>('[aria-label="Done today: Move for 20 min"]')!.click(); });
    press(button("Clear sample"));
    expect($(".ht-sample")).toBeNull();
    expect(saved()[0].checks).toEqual({ [TODAY]: true });
    expect(saved()[1].checks).toEqual({});
    expect($('[role="status"]')!.textContent).toBe("Cleared the sample history.");
    // Real check-ins exist now, so the sample is not offered again.
    expect(button("Try with sample history")).toBeUndefined();
  });
});

describe("sample history", () => {
  it("is offered only with no check-ins, fills the same saved list with a labelled sample, and Clear sample takes only it out", () => {
    press(button("Try with sample history"));
    expect(button("Try with sample history")).toBeUndefined();
    expect($(".ht-sample")!.textContent).toContain("Sample history — clear it any time");
    expect(host.textContent).toContain("5-day streak");
    // Stored the same way as real check-ins, never on today.
    expect(Object.keys(saved()[0].checks)).toHaveLength(11);
    expect(saved()[0].checks[TODAY]).toBeUndefined();
    expect(saved()[0].checks[YESTERDAY]).toBe(true);
    expect(JSON.parse(localStorage.getItem(SAMPLE_KEY)!).move).toHaveLength(11);
    // A real tick made after the sample stays when the sample is cleared.
    act(() => { $<HTMLInputElement>('[aria-label="Done today: Move for 20 min"]')!.click(); });
    press(button("Clear sample"));
    expect($(".ht-sample")).toBeNull();
    expect(saved()[0].checks).toEqual({ [TODAY]: true });
    expect(saved()[1].checks).toEqual({});
    expect($('[role="status"]')!.textContent).toBe("Cleared the sample history.");
    // Real check-ins exist now, so the sample is not offered again.
    expect(button("Try with sample history")).toBeUndefined();
  });
});

describe("Clear sample never removes a check-in the person made", () => {
  it("adds no sample, and keeps no record of one, when another tab saves a check-in while it is being added", () => {
    const real = SEED_HABITS.map((habit, index) => (index === 0 ? { ...habit, checks: { [YESTERDAY]: true } } : habit));
    const write = Storage.prototype.setItem;
    let otherTab = true;
    const spy = vi.spyOn(localStorage, "setItem").mockImplementation((key, value) => {
      write.call(localStorage, key, value);
      if (key !== SAMPLE_KEY || !otherTab) return;
      otherTab = false;
      write.call(localStorage, STORAGE_KEY, JSON.stringify(real));
    });
    press(button("Try with sample history"));
    spy.mockRestore();
    expect(button("Clear sample")).toBeUndefined();
    expect(saved()[0].checks).toEqual({ [YESTERDAY]: true });
  });

  it("keeps a day ticked again after a clear that could not be saved", () => {
    press(button("Try with sample history"));
    const write = Storage.prototype.setItem;
    const spy = vi.spyOn(localStorage, "setItem").mockImplementation((key, value) => {
      if (key === STORAGE_KEY) throw new DOMException("full", "QuotaExceededError");
      write.call(localStorage, key, value);
    });
    press(button("Clear sample"));
    spy.mockRestore();
    // The sample's ticks are off the screen, so yesterday is the person's to tick.
    press(button("Last 14 days"));
    const yesterday = () => [...host.querySelectorAll<HTMLButtonElement>('[aria-label^="Move for 20 min, "]')].at(-2)!;
    expect(yesterday().getAttribute("aria-pressed")).toBe("false");
    press(yesterday());
    press(button("Clear sample"));
    expect(saved()[0].checks).toEqual({ [YESTERDAY]: true });
  });

  it("keeps a day ticked again after its untick could not be taken off the sample record", () => {
    press(button("Try with sample history"));
    press(button("Last 14 days"));
    const yesterday = () => [...host.querySelectorAll<HTMLButtonElement>('[aria-label^="Move for 20 min, "]')].at(-2)!;
    const write = Storage.prototype.setItem;
    const spy = vi.spyOn(localStorage, "setItem").mockImplementation((key, value) => {
      if (key === SAMPLE_KEY) throw new DOMException("full", "QuotaExceededError");
      write.call(localStorage, key, value);
    });
    press(yesterday());
    spy.mockRestore();
    press(yesterday());
    expect(JSON.parse(localStorage.getItem(SAMPLE_KEY)!).move).not.toContain(YESTERDAY);
    press(button("Clear sample"));
    expect(saved()[0].checks).toEqual({ [YESTERDAY]: true });
  });

  it("leaves another tab's check-in alone when it is saved between a refused sample write and taking it back", () => {
    const real = SEED_HABITS.map((habit, index) => (index === 0 ? { ...habit, checks: { [YESTERDAY]: true } } : habit));
    const write = Storage.prototype.setItem;
    let otherTab = true;
    const spy = vi.spyOn(localStorage, "setItem").mockImplementation((key, value) => {
      if (key !== STORAGE_KEY || !otherTab) return write.call(localStorage, key, value);
      otherTab = false;
      write.call(localStorage, STORAGE_KEY, JSON.stringify(real));
      throw new DOMException("full", "QuotaExceededError");
    });
    press(button("Try with sample history"));
    spy.mockRestore();
    expect(saved()[0].checks).toEqual({ [YESTERDAY]: true });
  });

  it("keeps another tab's sample record when that tab adds its sample first", () => {
    const theirs = JSON.stringify({ move: [YESTERDAY] });
    const real = SEED_HABITS.map((habit, index) => (index === 0 ? { ...habit, checks: { [YESTERDAY]: true } } : habit));
    const read = Storage.prototype.getItem;
    let otherTab = true;
    // The other tab finishes just before this one reads the record it is about to replace.
    const spy = vi.spyOn(localStorage, "getItem").mockImplementation((key) => {
      if (key === SAMPLE_KEY && otherTab) {
        otherTab = false;
        localStorage.setItem(SAMPLE_KEY, theirs);
        localStorage.setItem(STORAGE_KEY, JSON.stringify(real));
      }
      return read.call(localStorage, key);
    });
    press(button("Try with sample history"));
    spy.mockRestore();
    expect(localStorage.getItem(SAMPLE_KEY)).toBe(theirs);
  });

  it("does not bring back a sample record another tab cleared while this one was adding", () => {
    localStorage.setItem(SAMPLE_KEY, JSON.stringify({ move: [YESTERDAY] }));
    const real = SEED_HABITS.map((habit, index) => (index === 0 ? { ...habit, checks: { [YESTERDAY]: true } } : habit));
    // The record is there before this tab's screen catches up, so the offer is still showing.
    const write = Storage.prototype.setItem;
    let otherTab = true;
    const spy = vi.spyOn(localStorage, "setItem").mockImplementation((key, value) => {
      write.call(localStorage, key, value);
      if (key !== SAMPLE_KEY || !otherTab) return;
      otherTab = false;
      write.call(localStorage, SAMPLE_KEY, "null");
      write.call(localStorage, STORAGE_KEY, JSON.stringify(real));
    });
    press(button("Try with sample history"));
    spy.mockRestore();
    expect(localStorage.getItem(SAMPLE_KEY)).toBe("null");
  });
});

describe("sample record and storage that refuses writes", () => {
  const yesterday = () => [...host.querySelectorAll<HTMLButtonElement>('[aria-label^="Move for 20 min, "]')].at(-2)!;
  const marked = () => JSON.parse(localStorage.getItem(SAMPLE_KEY)!).move as string[];
  function refuse(refused: string) {
    const write = Storage.prototype.setItem;
    return vi.spyOn(localStorage, "setItem").mockImplementation((key, value) => {
      if (key === refused) throw new DOMException("full", "QuotaExceededError");
      write.call(localStorage, key, value);
    });
  }
  beforeEach(() => {
    press(button("Try with sample history"));
    press(button("Last 14 days"));
  });

  it("does not save a tick the sample record would still claim", () => {
    const spy = refuse(SAMPLE_KEY);
    press(yesterday());
    press(yesterday());
    spy.mockRestore();
    expect(yesterday().getAttribute("aria-pressed")).toBe("false");
    expect(saved()[0].checks[YESTERDAY]).toBeFalsy();
    expect(host.textContent).toContain("Nothing was changed");
  });

  it("keeps the sample record when an untick could not be saved", () => {
    const spy = refuse(STORAGE_KEY);
    press(yesterday());
    spy.mockRestore();
    expect(marked()).toContain(YESTERDAY);
  });
});

describe("another tab clears the sample while this one adds it", () => {
  it("does not restore the record cleared after the ticks were saved", () => {
    const write = Storage.prototype.setItem;
    let otherTab = true;
    const spy = vi.spyOn(localStorage, "setItem").mockImplementation((key, value) => {
      write.call(localStorage, key, value);
      if (key !== STORAGE_KEY || !otherTab) return;
      otherTab = false;
      write.call(localStorage, STORAGE_KEY, JSON.stringify(SEED_HABITS));
      write.call(localStorage, SAMPLE_KEY, "null");
    });
    press(button("Try with sample history"));
    spy.mockRestore();
    expect(localStorage.getItem(SAMPLE_KEY)).toBe("null");
  });

  it("still records the ticks it saved after the other tab's clear", () => {
    const write = Storage.prototype.setItem;
    let otherTab = true;
    const spy = vi.spyOn(localStorage, "setItem").mockImplementation((key, value) => {
      write.call(localStorage, key, value);
      if (key !== SAMPLE_KEY || !otherTab) return;
      otherTab = false;
      write.call(localStorage, SAMPLE_KEY, "null");
    });
    press(button("Try with sample history"));
    spy.mockRestore();
    expect(JSON.parse(localStorage.getItem(SAMPLE_KEY)!).move.length).toBeGreaterThan(0);
  });
});

describe("last 14 days", () => {
  it("a Today tick after midnight, before the screen refreshes, records the new day, not the day the page rendered", () => {
    act(() => root.unmount());
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date(2026, 10, 18, 23, 59, 59));
    root = createRoot(host);
    act(() => root.render(<Home />));
    vi.setSystemTime(new Date(2026, 10, 19, 0, 0, 1));
    act(() => { $<HTMLInputElement>('[aria-label="Done today: Read before bed"]')!.click(); });
    const checks = saved().find((h: { name: string }) => h.name === "Read before bed").checks;
    expect(checks["2026-11-19"]).toBeTruthy();
    expect(checks["2026-11-18"]).toBeFalsy();
    expect($<HTMLInputElement>('[aria-label="Done today: Read before bed"]')!.checked).toBe(true);
  });

  it("a tap after midnight on a box ticked yesterday ticks the new day (state comes from the new day, not the stale box)", () => {
    act(() => root.unmount());
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date(2026, 10, 18, 23, 59, 59));
    habitStore.update(() => SEED_HABITS.map((h) => (h.id === "read" ? { ...h, checks: { "2026-11-18": true } } : h)));
    root = createRoot(host);
    act(() => root.render(<Home />));
    expect($<HTMLInputElement>('[aria-label="Done today: Read before bed"]')!.checked).toBe(true);
    vi.setSystemTime(new Date(2026, 10, 19, 0, 0, 1));
    act(() => { $<HTMLInputElement>('[aria-label="Done today: Read before bed"]')!.click(); });
    let checks = saved().find((h: { name: string }) => h.name === "Read before bed").checks;
    expect(checks).toEqual({ "2026-11-18": true, "2026-11-19": true });
    expect(host.querySelector('[role="status"]')!.textContent).toBe("Read before bed: done on Thursday 19 November.");
    // Same day now: the next tap follows the box as shown (ticked), so it unticks the new day only.
    act(() => { $<HTMLInputElement>('[aria-label="Done today: Read before bed"]')!.click(); });
    checks = saved().find((h: { name: string }) => h.name === "Read before bed").checks;
    expect(checks).toEqual({ "2026-11-18": true });
  });

  it("shows 14 days per habit, marks today, and a tap on yesterday counts toward the streak", () => {
    press(button("Last 14 days", $(".as-side")!));
    expect($("h1")!.textContent).toBe("Last 14 days");
    const move = $(".as-habit")!;
    expect(move.querySelectorAll(".as-day")).toHaveLength(14);
    expect(move.querySelector('[data-today="true"]')!.getAttribute("aria-pressed")).toBe("false");
    expect(move.querySelector('[data-today="true"]')!.getAttribute("aria-current")).toBe("date");
    expect(move.querySelectorAll('[aria-current="date"]')).toHaveLength(1);
    const yesterday = [...move.querySelectorAll<HTMLButtonElement>(".as-day")].at(-2)!;
    press(yesterday);
    expect(yesterday.getAttribute("aria-pressed")).toBe("true");
    expect(saved()[0].checks[YESTERDAY]).toBe(true);
    expect(yesterday.getAttribute("data-run")).toBe("1");
    expect(move.querySelector(".ht-streak")!.getAttribute("data-on")).toBe("true");
    expect(move.textContent).toContain("1-day streak · 1 of 14 days");
    expect(host.textContent).toContain("1 check-in across 3 habits");
    press(yesterday);
    expect(host.textContent).toContain("0 check-ins across 3 habits");
    expect(move.textContent).toContain("No streak yet");
    expect(yesterday.hasAttribute("data-run")).toBe(false);
    expect(move.querySelector(".ht-streak")!.hasAttribute("data-on")).toBe(false);
  });
});

describe("composer", () => {
  it("opens focused, keeps Add disabled until named, adds at the end and returns focus; Cancel adds nothing", () => {
    press(button("New habit"));
    expect(document.activeElement).toBe($(".as-composer input"));
    expect(button("Add", $(".as-composer")!).disabled).toBe(true);
    type($<HTMLInputElement>(".as-composer input")!, "Drink water");
    press(button("Add", $(".as-composer")!));
    expect(rowNames().at(-1)).toBe("Drink water");
    expect(document.activeElement?.textContent).toContain("New habit");
    press(button("New habit"));
    type($<HTMLInputElement>(".as-composer input")!, "Never added");
    press(button("Cancel"));
    expect(rowNames()).not.toContain("Never added");
  });

  it("still adds when crypto.randomUUID is missing (plain HTTP, older browsers)", () => {
    vi.stubGlobal("crypto", {});
    press(button("New habit"));
    type($<HTMLInputElement>(".as-composer input")!, "Stretch");
    press(button("Add", $(".as-composer")!));
    expect(saved().at(-1).id).toMatch(/^habit-\d+-[a-z0-9]+$/);
  });
});

describe("remove and undo", () => {
  it("keyboard removal focuses Undo; Undo restores in place and focuses New habit; removing all shows the empty state", () => {
    press($('[aria-label="Remove Read before bed"]')!, 0);
    expect(rowNames()).toEqual(["Move for 20 min", "One deep-work block"]);
    expect(document.activeElement?.textContent).toBe("Undo");
    press(button("Undo"));
    expect(rowNames()).toEqual(["Move for 20 min", "Read before bed", "One deep-work block"]);
    expect(document.activeElement?.textContent).toContain("New habit");
    for (const name of ["Move for 20 min", "Read before bed", "One deep-work block"]) press($(`[aria-label="Remove ${name}"]`)!, 1);
    expect(host.textContent).toContain("No habits yet");
  });

  it("remove the last habit, add one, then Undo puts the removed habit back in its old place", () => {
    press($('[aria-label="Remove One deep-work block"]')!, 1);
    press(button("New habit"));
    type($<HTMLInputElement>(".as-composer input")!, "Drink water");
    press(button("Add", $(".as-composer")!));
    expect(rowNames()).toEqual(["Move for 20 min", "Read before bed", "Drink water"]);
    press(button("Undo"));
    expect(rowNames()).toEqual(["Move for 20 min", "Read before bed", "One deep-work block", "Drink water"]);
  });

  it("remove the only habit, add one, then Undo puts the removed habit back first", () => {
    for (const name of ["Move for 20 min", "Read before bed"]) press($(`[aria-label="Remove ${name}"]`)!, 1);
    act(() => { $(".as-toast")!.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true })); });
    press($('[aria-label="Remove One deep-work block"]')!, 1);
    press(button("New habit"));
    type($<HTMLInputElement>(".as-composer input")!, "Drink water");
    press(button("Add", $(".as-composer")!));
    press(button("Undo"));
    expect(rowNames()).toEqual(["One deep-work block", "Drink water"]);
  });

  it("checked days carry a tick (not colour alone), and forced colors draw both checks with system colors", async () => {
    const { readFileSync } = await import("node:fs");
    const css = readFileSync(`${process.cwd()}/app/app-shell.css`, "utf8");
    expect(css).toMatch(/\.as-day\[aria-pressed="true"\]::after \{[^}]*content: ""[^}]*border: solid currentColor/);
    const block = css.indexOf("@media (forced-colors: active)");
    expect(block).toBeGreaterThan(css.indexOf(".as-check input:checked + span {"));
    expect(block).toBeGreaterThan(css.indexOf('.as-day[aria-pressed="true"] {'));
    const rules = css.slice(block);
    expect(rules).toContain("forced-color-adjust: none");
    expect(rules).toMatch(/\.as-check input:checked \+ span::after \{[^}]*border: solid HighlightText/);
    expect(rules).toMatch(/\.as-day\[aria-pressed="true"\] \{[^}]*background: Highlight; color: HighlightText/);
  });

  it("while the toast shows, the page reserves bottom space and scroll padding for it; closing releases it", () => {
    const space = () => document.documentElement.style.getPropertyValue("--as-toast-space");
    expect(space()).toBe("");
    press($('[aria-label="Remove Read before bed"]')!, 0);
    expect(space()).toMatch(/^\d+px$/);
    expect(parseInt(space(), 10)).toBeGreaterThanOrEqual(32);
    act(() => { $(".as-toast")!.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true })); });
    expect(space()).toBe("");
  });

  it("Escape dismisses; the toast waits while focused and closes six seconds after focus leaves; with the composer open focus goes to it", () => {
    press($('[aria-label="Remove Read before bed"]')!, 0);
    act(() => { $(".as-toast")!.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true })); });
    expect($(".as-toast")).toBeNull();
    vi.useFakeTimers();
    press($('[aria-label="Remove Move for 20 min"]')!, 0);
    act(() => { vi.advanceTimersByTime(7000); });
    expect($(".as-toast")).not.toBeNull();
    act(() => { button("New habit").focus(); });
    act(() => { vi.advanceTimersByTime(6000); });
    expect($(".as-toast")).toBeNull();
    press($('[aria-label="Remove One deep-work block"]')!, 0);
    press(button("New habit"));
    press(button("Undo"));
    expect(document.activeElement).toBe($(".as-composer input"));
  });

  it("removals inside the Undo window form one batch; Undo restores all, with their check-ins, in place", () => {
    act(() => { $<HTMLInputElement>('[aria-label="Done today: Read before bed"]')!.click(); });
    expect(saved().find((h: { name: string }) => h.name === "Read before bed").checks[TODAY]).toBeTruthy();
    const ticked = JSON.stringify(saved());
    vi.useFakeTimers();
    press($('[aria-label="Remove Read before bed"]')!, 0);
    act(() => { vi.advanceTimersByTime(4000); });
    press($('[aria-label="Remove Move for 20 min"]')!, 0);
    expect(rowNames()).toEqual(["One deep-work block"]);
    expect($(".as-toast span")!.textContent).toBe("Removed 2 habits");
    expect(host.querySelector('[role="status"]')!.textContent).toContain("Removed 2 habits");
    expect(button("Undo").getAttribute("aria-label")).toBe("Undo remove of 2 habits");
    // The second removal restarted the timer: 4 s + 4 s after the first, the toast is still open.
    act(() => { button("New habit").focus(); });
    act(() => { vi.advanceTimersByTime(4000); });
    expect($(".as-toast")).not.toBeNull();
    press(button("Undo"));
    expect(rowNames()).toEqual(["Move for 20 min", "Read before bed", "One deep-work block"]);
    expect(JSON.stringify(saved())).toBe(ticked);
    expect(host.querySelector('[role="status"]')!.textContent).toBe("Restored 2 habits.");
  });
});

describe("delete with undo", () => {
  it("Remove, then Undo, brings back the same habit with its id, check-ins and place", () => {
    act(() => { $<HTMLInputElement>('[aria-label="Done today: Read before bed"]')!.click(); });
    const before = saved();
    press($('[aria-label="Remove Read before bed"]')!, 1);
    expect(rowNames()).toEqual(["Move for 20 min", "One deep-work block"]);
    expect(saved().map((h: { name: string }) => h.name)).toEqual(["Move for 20 min", "One deep-work block"]);
    press(button("Undo"));
    expect(rowNames()).toEqual(["Move for 20 min", "Read before bed", "One deep-work block"]);
    expect(saved()).toEqual(before);
    expect(saved()[1].checks[TODAY]).toBe(true);
  });

  it("Remove, then no Undo for 6 seconds, deletes the habit for good", () => {
    vi.useFakeTimers();
    press($('[aria-label="Remove Read before bed"]')!, 1);
    act(() => { vi.advanceTimersByTime(5999); });
    expect($(".as-toast")).not.toBeNull();
    act(() => { vi.advanceTimersByTime(1); });
    expect($(".as-toast")).toBeNull();
    expect(rowNames()).toEqual(["Move for 20 min", "One deep-work block"]);
    expect(saved().map((h: { name: string }) => h.name)).toEqual(["Move for 20 min", "One deep-work block"]);
  });

  it("Remove sits apart from Rename: a gap before it in both views, and its own class", async () => {
    const { readFileSync } = await import("node:fs");
    const css = readFileSync(`${process.cwd()}/app/app-shell.css`, "utf8");
    expect(css).toContain(".as-row-check.as-row.as-row-habit { grid-template-columns: 44px minmax(0, 1fr) 44px 12px 44px; gap: 4px 8px; }");
    expect(css).toContain(".as-row-check.as-row.as-row-habit .as-remove { grid-column: 5; }");
    expect(css).toContain(".as-goal-actions .as-remove { margin-left: 12px; }");
    expect($('[aria-label="Remove Read before bed"]')!.classList.contains("as-remove")).toBe(true);
  });
});

describe("review 2026-11-18", () => {
  it("counts carry their unit: Today shows done/total, history says check-ins", () => {
    const side = $(".as-side")!;
    expect(button("Today", side).textContent).toBe("Today0/3, 0 of 3 done");
    act(() => { $<HTMLInputElement>('[aria-label="Done today: Read before bed"]')!.click(); });
    expect(button("Today", side).textContent).toBe("Today1/3, 1 of 3 done");
    expect(button("Last 14 days", side).querySelector(".as-sr")!.textContent).toBe(", 1 check-in");
  });

  it("marks today in the grid in text and in the button name", () => {
    press(button("Last 14 days", $(".as-side")!));
    const todayCell = $('.as-habit [data-today="true"]')!;
    expect(todayCell.querySelector("span")!.textContent).toBe("Today");
    expect(todayCell.getAttribute("aria-label")).toMatch(/^Move for 20 min, .+, today$/);
    expect(host.querySelectorAll('.as-day[aria-label$=", today"]')).toHaveLength(3);
  });

  it("refuses a duplicate name with a visible reason and caps the length", () => {
    press(button("New habit"));
    const input = $<HTMLInputElement>('input[placeholder^="Something small"]')!;
    expect(input.maxLength).toBe(60);
    type(input, "  read BEFORE bed ");
    expect(button("Add").disabled).toBe(true);
    expect($("#habit-name-hint")!.textContent).toBe("You already track “read BEFORE bed”.");
    expect(input.getAttribute("aria-invalid")).toBe("true");
    act(() => { input.form!.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true })); });
    expect(rowNames()).toEqual(["Move for 20 min", "Read before bed", "One deep-work block"]);
  });

  it("renames a habit in Today and keeps its check-ins; Escape cancels and focus returns to Rename", () => {
    act(() => { $<HTMLInputElement>('[aria-label="Done today: Read before bed"]')!.click(); });
    press($('[aria-label="Rename Read before bed"]')!);
    const field = $<HTMLInputElement>('[aria-label="New name for Read before bed"]')!;
    expect(document.activeElement).toBe(field);
    type(field, "One deep-work block");
    expect(button("Save").disabled).toBe(true);
    expect(host.textContent).toContain("You already track “One deep-work block”.");
    type(field, "Read 10 pages");
    act(() => { field.form!.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true })); });
    expect(rowNames()).toEqual(["Move for 20 min", "Read 10 pages", "One deep-work block"]);
    expect(saved()[1]).toMatchObject({ id: "read", name: "Read 10 pages" });
    expect(saved()[1].checks[TODAY]).toBe(true);
    expect(document.activeElement).toBe($('[aria-label="Rename Read 10 pages"]'));
    press($('[aria-label="Rename Read 10 pages"]')!);
    const again = $<HTMLInputElement>('[aria-label="New name for Read 10 pages"]')!;
    type(again, "Something else");
    act(() => { again.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true })); });
    expect(rowNames()).toEqual(["Move for 20 min", "Read 10 pages", "One deep-work block"]);
    expect(document.activeElement).toBe($('[aria-label="Rename Read 10 pages"]'));
  });

  it("the 14-day view has Rename and Remove for each habit", () => {
    press(button("Last 14 days", $(".as-side")!));
    press($('.as-habit [aria-label="Rename Move for 20 min"]')!);
    const field = $<HTMLInputElement>('[aria-label="New name for Move for 20 min"]')!;
    type(field, "   ");
    expect(host.textContent).toContain("A name is required.");
    press(button("Cancel", $(".as-habit")!));
    expect($("#habit-move")!.textContent).toBe("Move for 20 min");
    press($('.as-habit [aria-label="Remove Move for 20 min"]')!, 1);
    expect(host.querySelectorAll(".as-habit")).toHaveLength(2);
    expect(host.textContent).toContain("Removed “Move for 20 min”");
  });
});

describe("names and Undo (Codex review 2026-11-19)", () => {
  // Another tab saving without this tab hearing the storage event yet.
  const otherTabSaves = (list: unknown) => localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  const submit = (form: Element) => act(() => { form.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true })); });

  it("a name waiting in the Undo toast cannot be added or used for a rename", () => {
    press($('[aria-label="Remove Read before bed"]')!, 1);
    press(button("New habit"));
    const input = $<HTMLInputElement>('input[placeholder^="Something small"]')!;
    type(input, "read before bed");
    expect($("#habit-name-hint")!.textContent).toBe("“Read before bed” is waiting in Undo. Undo it or pick another name.");
    expect(button("Add").disabled).toBe(true);
    press(button("Cancel", $(".as-composer")!));
    press($('[aria-label="Rename Move for 20 min"]')!);
    type($<HTMLInputElement>('[aria-label="New name for Move for 20 min"]')!, "Read before bed");
    expect(button("Save").disabled).toBe(true);
    expect(host.textContent).toContain("is waiting in Undo");
  });

  it("Add keeps the form and the text when another tab saved the same name first", () => {
    press(button("New habit"));
    const input = $<HTMLInputElement>('input[placeholder^="Something small"]')!;
    type(input, "Walk");
    expect(button("Add").disabled).toBe(false);
    otherTabSaves([...SEED_HABITS, { id: "other", name: "Walk", checks: {} }]);
    submit(input.form!);
    expect($(".as-composer")).not.toBeNull();
    expect(input.value).toBe("Walk");
    expect($("#habit-name-hint")!.textContent).toBe("You already track “Walk”.");
    expect(host.querySelector('[role="status"]')!.textContent).not.toContain("Added");
    expect(saved().filter((h: { name: string }) => h.name === "Walk")).toHaveLength(1);
  });

  it("Rename stays open when another tab took the name first", () => {
    press($('[aria-label="Rename Move for 20 min"]')!);
    const field = $<HTMLInputElement>('[aria-label="New name for Move for 20 min"]')!;
    type(field, "Swim");
    otherTabSaves([...SEED_HABITS, { id: "other", name: "Swim", checks: {} }]);
    submit(field.form!);
    expect($('[aria-label="New name for Move for 20 min"]')).not.toBeNull();
    expect(host.textContent).toContain("You already track “Swim”.");
    expect(saved().find((h: { id: string }) => h.id === "move").name).toBe("Move for 20 min");
  });

  it("Undo never makes two habits with one name: a clash comes back as “name (2)” with its history", () => {
    act(() => { $<HTMLInputElement>('[aria-label="Done today: Read before bed"]')!.click(); });
    press($('[aria-label="Remove Read before bed"]')!, 1);
    otherTabSaves([...saved(), { id: "other", name: "Read before bed", checks: {} }]);
    press(button("Undo", $(".as-toast")!));
    const list = saved();
    expect(list.map((h: { name: string }) => h.name)).toEqual(["Move for 20 min", "Read before bed (2)", "One deep-work block", "Read before bed"]);
    expect(list[1].checks[TODAY]).toBe(true);
    expect(host.querySelector('[role="status"]')!.textContent).toBe("Restored “Read before bed” as “Read before bed (2)” (the name was taken).");
  });

  it("a rename draft survives switching views without pulling focus into the field", () => {
    press($('[aria-label="Rename Read before bed"]')!);
    type($<HTMLInputElement>('[aria-label="New name for Read before bed"]')!, "Read 20 pages");
    const historyButton = button("Last 14 days", $(".as-side")!);
    act(() => historyButton.focus());
    press(historyButton);
    expect($<HTMLInputElement>('[aria-label="New name for Read before bed"]')!.value).toBe("Read 20 pages");
    expect(document.activeElement).toBe(historyButton);
  });
});

describe("final Codex round (2026-11-19)", () => {
  const otherTabSaves = (list: unknown) => localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  const submit = (form: Element) => act(() => { form.dispatchEvent(new Event("submit", { bubbles: true, cancelable: true })); });
  const status = () => host.querySelector('[role="status"]')!.textContent;

  it("a Today tick saves the state the person chose, even when another tab already ticked it", () => {
    const box = $<HTMLInputElement>('[aria-label="Done today: Read before bed"]')!;
    expect(box.checked).toBe(false);
    otherTabSaves(SEED_HABITS.map((h) => (h.id === "read" ? { ...h, checks: { [TODAY]: true } } : h)));
    act(() => { box.click(); });
    expect(saved()[1].checks[TODAY]).toBe(true);
    expect(status()).toMatch(/^Read before bed: done on /);
    expect($<HTMLInputElement>('[aria-label="Done today: Read before bed"]')!.checked).toBe(true);
  });

  it("an untick saves not done, even when another tab already unticked it", () => {
    const box = $<HTMLInputElement>('[aria-label="Done today: Move for 20 min"]')!;
    act(() => { box.click(); });
    expect(saved()[0].checks[TODAY]).toBe(true);
    otherTabSaves(saved().map((h: { id: string }) => (h.id === "move" ? { ...h, checks: {} } : h)));
    act(() => { box.click(); });
    expect(saved()[0].checks[TODAY]).toBeUndefined();
    expect(status()).toMatch(/^Move for 20 min: not done on /);
  });

  it("a day in the 14-day grid also saves the shown choice", () => {
    press(button("Last 14 days", $(".as-side")!));
    otherTabSaves(SEED_HABITS.map((h) => (h.id === "move" ? { ...h, checks: { [YESTERDAY]: true } } : h)));
    const cell = [...host.querySelectorAll<HTMLButtonElement>(".as-habit:first-child .as-day")].at(-2)!;
    expect(cell.getAttribute("aria-pressed")).toBe("false");
    press(cell);
    expect(saved()[0].checks[YESTERDAY]).toBe(true);
  });

  it("a rename field emptied and refilled with the original name can be saved again", () => {
    press($('[aria-label="Rename Read before bed"]')!);
    const field = $<HTMLInputElement>('[aria-label="New name for Read before bed"]')!;
    type(field, "");
    expect(button("Save").disabled).toBe(true);
    expect(host.textContent).toContain("A name is required.");
    type(field, "Read before bed");
    expect(button("Save").disabled).toBe(false);
    expect(field.getAttribute("aria-invalid")).toBeNull();
    submit(field.form!);
    expect($('[aria-label="New name for Read before bed"]')).toBeNull();
    expect(rowNames()).toEqual(["Move for 20 min", "Read before bed", "One deep-work block"]);
  });

  it("a refused name is not remembered: once the other tab frees it, Add works without retyping", () => {
    press(button("New habit"));
    const input = $<HTMLInputElement>('input[placeholder^="Something small"]')!;
    type(input, "Walk");
    otherTabSaves([...SEED_HABITS, { id: "other", name: "Walk", checks: {} }]);
    submit(input.form!);
    expect($("#habit-name-hint")!.textContent).toBe("You already track “Walk”.");
    otherTabSaves(SEED_HABITS);
    act(() => { window.dispatchEvent(new StorageEvent("storage", { key: STORAGE_KEY })); });
    expect(button("Add").disabled).toBe(false);
    submit(input.form!);
    expect(saved().map((h: { name: string }) => h.name)).toContain("Walk");
    expect($(".as-composer")).toBeNull();
  });
});
