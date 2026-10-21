"use client";

import { useEffect, useRef, type RefObject } from "react";

/** Animate the scene as one rolling plane; cancel interrupted transitions cleanly. */
export function useWeatherTransition(
  root: RefObject<HTMLElement | null>,
  sceneKey: string,
  forecastKey: string,
) {
  const previous = useRef({ sceneKey, forecastKey });
  useEffect(() => {
    const before = previous.current;
    previous.current = {
      sceneKey,
      forecastKey: forecastKey || before.forecastKey,
    };
    const element = root.current;
    if (!element || matchMedia("(prefers-reduced-motion: reduce)").matches)
      return;
    const animations: Animation[] = [];
    const locationChanged =
      forecastKey &&
      before.forecastKey &&
      forecastKey.split(":").slice(0, 2).join(":") !==
        before.forecastKey.split(":").slice(0, 2).join(":");
    if (before.sceneKey !== sceneKey || locationChanged) {
      const sky = element.querySelector(".atmosphere");
      if (sky)
        animations.push(
          sky.animate(
            [
              {
                opacity: 0.5,
                transform: "translate3d(0, 7vh, 0) rotate(-4deg) scale(1.12)",
              },
              {
                opacity: 1,
                transform: "translate3d(0, 0, 0) rotate(0deg) scale(1)",
              },
            ],
            { duration: 2600, easing: "cubic-bezier(.37,0,.18,1)" },
          ),
        );
    }
    if (forecastKey && before.forecastKey !== forecastKey) {
      const sections = element.querySelectorAll(
        ".hero-content, .hourly, .forecast, .details",
      );
      sections.forEach((section, i) =>
        animations.push(
          section.animate(
            [
              {
                opacity: 0.35,
                transform:
                  "perspective(1100px) translateY(20px) rotateX(-5deg)",
                transformOrigin: "50% 100%",
              },
              {
                opacity: 1,
                transform: "perspective(1100px) translateY(0) rotateX(0deg)",
                transformOrigin: "50% 100%",
              },
            ],
            {
              duration: 1400,
              delay: 200 + i * 160,
              easing: "cubic-bezier(.37,0,.18,1)",
              fill: "backwards",
            },
          ),
        ),
      );
    }
    const preference = matchMedia("(prefers-reduced-motion: reduce)");
    const stop = () => {
      if (preference.matches) animations.forEach((a) => a.cancel());
    };
    preference.addEventListener("change", stop);
    return () => {
      animations.forEach((a) => a.cancel());
      preference.removeEventListener("change", stop);
    };
  }, [root, sceneKey, forecastKey]);
}
