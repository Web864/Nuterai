import { useEffect } from "react";
import { useRouterState } from "@tanstack/react-router";

const TARGETS = [
  "main > header",
  "main > section",
  "main [data-slot='card']",
  "main ol > li",
  "main form",
  "main [role='dialog']",
].join(",");

/**
 * Shared progressive scroll-reveal coordinator. It never hides content until
 * after the client mounts, and it opts out entirely for reduced motion.
 */
export function MotionProvider() {
  // Wait for the router to settle so lazy route components finish hydrating
  // before we add attributes to server-rendered markup (otherwise React logs a
  // hydration mismatch on public pages).
  const routerIdle = useRouterState({ select: (state) => state.status === "idle" });
  const pathname = useRouterState({ select: (state) => state.location.pathname });

  useEffect(() => {
    if (!routerIdle) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    let cleanup: (() => void) | undefined;
    // Extra beat after the router is idle: the lazy route chunk can still be
    // hydrating, and touching its DOM early triggers React's mismatch warning.
    const timer = window.setTimeout(() => {
      cleanup = reveal();
    }, 400);
    return () => {
      window.clearTimeout(timer);
      cleanup?.();
    };
  }, [routerIdle, pathname]);

  return null;
}

function reveal(): () => void {
  const targets = Array.from(document.querySelectorAll<HTMLElement>(TARGETS)).filter(
    (element) => !element.closest("[data-motion-skip]") && element.dataset.motion !== "skip",
  );

  targets.forEach((element, index) => {
    element.dataset.motion = "reveal";
    element.style.setProperty("--motion-index", String(Math.min(index % 6, 5)));
  });

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        (entry.target as HTMLElement).dataset.motionVisible = "true";
        observer.unobserve(entry.target);
      });
    },
    { rootMargin: "0px 0px -8%", threshold: 0.08 },
  );

  targets.forEach((element) => observer.observe(element));
  return () => observer.disconnect();
}
