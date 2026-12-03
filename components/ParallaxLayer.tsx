"use client";

import { useEffect, useRef, type ReactNode } from "react";

type ScrollSubscriber = () => void;

const subscribers = new Set<ScrollSubscriber>();
let rafId: number | null = null;
let listenersAttached = false;

function notifyAll() {
  rafId = null;
  subscribers.forEach((fn) => fn());
}

function scheduleUpdate() {
  if (rafId !== null) return;
  rafId = window.requestAnimationFrame(notifyAll);
}

function subscribeScroll(fn: ScrollSubscriber): () => void {
  subscribers.add(fn);
  if (!listenersAttached && typeof window !== "undefined") {
    window.addEventListener("scroll", scheduleUpdate, { passive: true });
    window.addEventListener("resize", scheduleUpdate, { passive: true });
    listenersAttached = true;
  }
  scheduleUpdate();

  return () => {
    subscribers.delete(fn);
    if (subscribers.size === 0 && listenersAttached && typeof window !== "undefined") {
      window.removeEventListener("scroll", scheduleUpdate);
      window.removeEventListener("resize", scheduleUpdate);
      if (rafId !== null) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
      listenersAttached = false;
    }
  };
}

interface ParallaxLayerProps {
  /** Positive shifts down slower/deeper; negative lifts slightly ahead of scroll. */
  speed?: number;
  /** Maximum pixel displacement in either direction so adjacent sections never collide. */
  maxOffset?: number;
  className?: string;
  children: ReactNode;
}

export function ParallaxLayer({
  speed = -0.14,
  maxOffset = 44,
  className = "",
  children,
}: ParallaxLayerProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    let unsubscribe: (() => void) | null = null;

    const update = () => {
      if (mq.matches) {
        el.style.transform = "";
        return;
      }
      const rect = el.getBoundingClientRect();
      const viewportHeight = window.innerHeight || 1;
      // Normalized distance from viewport center (-1 at top edge, +1 at bottom edge)
      const centerDelta = rect.top + rect.height / 2 - viewportHeight / 2;
      const rawOffset = centerDelta * speed;
      const clamped = Math.max(-maxOffset, Math.min(maxOffset, rawOffset));
      el.style.transform = `translate3d(0, ${clamped.toFixed(1)}px, 0)`;
    };

    const syncMode = () => {
      if (mq.matches) {
        el.style.transform = "";
        unsubscribe?.();
        unsubscribe = null;
      } else if (!unsubscribe) {
        unsubscribe = subscribeScroll(update);
      }
    };

    syncMode();
    mq.addEventListener("change", syncMode);
    return () => {
      mq.removeEventListener("change", syncMode);
      unsubscribe?.();
      el.style.transform = "";
    };
  }, [speed, maxOffset]);

  return (
    <div ref={ref} className={`will-change-transform ${className}`}>
      {children}
    </div>
  );
}

export function ScrollProgressRail() {
  const barRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = barRef.current;
    if (!el) return;

    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      const doc = document.documentElement;
      const maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
      const ratio = Math.max(0, Math.min(1, window.scrollY / maxScroll));
      el.style.transform = `scaleX(${ratio.toFixed(4)})`;
    };

    if (mq.matches) {
      update();
      return;
    }

    return subscribeScroll(update);
  }, []);

  return (
    <div
      aria-hidden="true"
      className="h-[2px] w-full bg-subtle overflow-hidden"
    >
      <div
        ref={barRef}
        className="h-full w-full bg-envy origin-left"
        style={{ transform: "scaleX(0)" }}
      />
    </div>
  );
}

interface ScrollScrubBarsProps {
  bars: { label: string; heightPct: number; highlight?: boolean }[];
}

export function ScrollScrubBars({ bars }: ScrollScrubBarsProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const barRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const apply = (progress: number) => {
      barRefs.current.forEach((node, idx) => {
        if (!node) return;
        const stagger = Math.max(0, Math.min(1, progress * 1.35 - idx * 0.03));
        const scale = 0.25 + stagger * 0.75;
        node.style.transform = `scaleY(${scale.toFixed(3)})`;
      });
    };

    if (mq.matches) {
      apply(1);
      return;
    }

    const update = () => {
      const rect = container.getBoundingClientRect();
      const vh = window.innerHeight || 1;
      const progress = Math.max(0, Math.min(1, (vh * 0.92 - rect.top) / (vh * 0.55)));
      apply(progress);
    };

    return subscribeScroll(update);
  }, [bars]);

  return (
    <div
      ref={containerRef}
      role="img"
      aria-label="Grafik simulasi kurva distribusi penghasilan 12 kolom dengan posisi persentil contoh disorot"
      className="flex items-end gap-1.5 sm:gap-2 h-40 pt-6 border-b border-control pb-2"
    >
      {bars.map((bar, i) => (
        <div
          key={bar.label}
          className="flex-1 h-full flex flex-col justify-end items-center relative"
        >
          {bar.highlight && (
            <span className="absolute -top-6 whitespace-nowrap font-mono text-[10px] font-bold tracking-wider text-envy">
              CONTOH P74
            </span>
          )}
          <div
            ref={(el) => {
              barRefs.current[i] = el;
            }}
            style={{ height: `${bar.heightPct}%` }}
            className={`w-full origin-bottom rounded-[1px] ${
              bar.highlight ? "bg-envy" : "bg-subtle border-t border-control"
            }`}
          />
        </div>
      ))}
    </div>
  );
}
