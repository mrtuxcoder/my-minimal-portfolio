import type { ThemeId, ThemeTransitionType } from "./registry";
import { applyThemeClass } from "./registry";

export interface TransitionOrigin {
  x: number;
  y: number;
}

export interface ThemeTransitionContext {
  nextTheme: ThemeId;
  origin?: TransitionOrigin;
  commit: () => void;
}

function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return true;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function supportsViewTransitions(): boolean {
  return (
    typeof document !== "undefined" &&
    "startViewTransition" in document &&
    typeof (document as Document & { startViewTransition?: unknown })
      .startViewTransition === "function"
  );
}

function runCircularTransition({
  nextTheme,
  origin,
  commit,
}: ThemeTransitionContext): void {
  const apply = () => {
    applyThemeClass(nextTheme);
    commit();
  };

  if (!supportsViewTransitions() || prefersReducedMotion()) {
    apply();
    return;
  }

  const x = origin?.x ?? window.innerWidth / 2;
  const y = origin?.y ?? window.innerHeight / 2;
  const endRadius = Math.hypot(
    Math.max(x, window.innerWidth - x),
    Math.max(y, window.innerHeight - y)
  );

  try {
    const startViewTransition = (
      document as Document & {
        startViewTransition: (cb: () => void) => { ready: Promise<void> };
      }
    ).startViewTransition.bind(document);

    const transition = startViewTransition(apply);
    transition.ready
      .then(() => {
        document.documentElement.animate(
          {
            clipPath: [
              `circle(0px at ${x}px ${y}px)`,
              `circle(${endRadius}px at ${x}px ${y}px)`,
            ],
          },
          {
            duration: 400,
            easing: "cubic-bezier(0.4, 0, 0.2, 1)",
            pseudoElement: "::view-transition-new(root)",
          } as KeyframeAnimationOptions & { pseudoElement?: string }
        );
      })
      .catch(() => {});
  } catch {
    apply();
  }
}

const TRANSITION_HANDLERS: Record<
  ThemeTransitionType,
  (ctx: ThemeTransitionContext) => void
> = {
  circular: runCircularTransition,
  none: ({ nextTheme, commit }) => {
    applyThemeClass(nextTheme);
    commit();
  },
};

export function runThemeTransition(
  type: ThemeTransitionType,
  ctx: ThemeTransitionContext
): void {
  const handler = TRANSITION_HANDLERS[type] ?? TRANSITION_HANDLERS.none;
  handler(ctx);
}
