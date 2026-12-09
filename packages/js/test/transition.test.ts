import { afterEach, describe, expect, it, vi } from "vitest";
import { transition } from "../src/index.ts";

// 001 T079 — transition(): runs a DOM update inside a View Transition when it can, and directly otherwise
// (no API, or prefers-reduced-motion), so callers never branch on support.

type Started = { updateCallbackDone: Promise<void>; finished: Promise<void> };

const motion = (reduce: boolean) =>
  vi
    .spyOn(window, "matchMedia")
    .mockImplementation(
      (q) => ({ matches: reduce && q.includes("reduce"), media: q }) as MediaQueryList,
    );

afterEach(() => {
  vi.restoreAllMocks();
  Object.assign(document, { startViewTransition: undefined });
  document.documentElement.className = "";
});

describe("transition", () => {
  it("wraps the update in startViewTransition when available", async () => {
    let finish = () => {};
    const start = vi.fn((update: () => void): Started => {
      update();
      return {
        updateCallbackDone: Promise.resolve(),
        finished: new Promise<void>((r) => {
          finish = r;
        }),
      };
    });
    Object.assign(document, { startViewTransition: start });
    motion(false);
    const update = vi.fn();
    await transition(update);
    expect(start).toHaveBeenCalledTimes(1);
    expect(update).toHaveBeenCalledTimes(1);
    finish();
  });

  it("marks the root for a sliding transition and clears it when finished", async () => {
    let finish = () => {};
    const finished = new Promise<void>((r) => {
      finish = r;
    });
    Object.assign(document, {
      startViewTransition: (update: () => void): Started => {
        update();
        return { updateCallbackDone: Promise.resolve(), finished };
      },
    });
    motion(false);
    let during = false;
    await transition(
      () => {
        during = document.documentElement.classList.contains("nb-vt-slide");
      },
      { slide: true },
    );
    expect(during).toBe(true);
    finish();
    await finished;
    await Promise.resolve();
    expect(document.documentElement.classList.contains("nb-vt-slide")).toBe(false);
  });

  it("runs the update directly under reduced motion", async () => {
    const start = vi.fn();
    Object.assign(document, { startViewTransition: start });
    motion(true);
    const update = vi.fn();
    await transition(update);
    expect(start).not.toHaveBeenCalled();
    expect(update).toHaveBeenCalledTimes(1);
  });

  it("runs the update directly without the API, and awaits async updates", async () => {
    motion(false);
    const order: string[] = [];
    await transition(async () => {
      await Promise.resolve();
      order.push("updated");
    });
    order.push("after");
    expect(order).toEqual(["updated", "after"]);
  });
});
