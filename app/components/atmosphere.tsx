import type { CSSProperties } from "react";
import type { SkyPhase, SkyWeather } from "@/lib/weather";
/** Decorative, deterministic scene: no network assets, randomness or hydration mismatch. */
export function Atmosphere({
  phase,
  weather,
}: {
  phase: SkyPhase;
  weather: SkyWeather;
}) {
  const precipitation = ["rain", "storm", "snow"].includes(weather);
  return (
    <div className="atmosphere" aria-hidden="true">
      <div className="sky-wash" />
      <div className="sky-aura" />
      {phase === "night" && weather === "clear" && (
        <div className="star-field">
          {Array.from({ length: 48 }, (_, i) => (
            <i
              key={i}
              style={{
                left: `${(i * 37 + 7) % 100}%`,
                top: `${(i * 19 + 3) % 64}%`,
                width: i % 4 === 0 ? 3 : 2,
                height: i % 4 === 0 ? 3 : 2,
                animationDelay: `${i % 7}s`,
              }}
            />
          ))}
        </div>
      )}
      <div className="celestial-body">
        <div className="celestial-halo" />
      </div>
      <div className="sky-cloud cloud-one" />
      <div className="sky-cloud cloud-two" />
      <div className="sky-cloud cloud-three" />
      <svg
        className="horizon horizon-far"
        viewBox="0 0 1440 650"
        preserveAspectRatio="none"
      >
        <path d="M0 470 Q180 190 420 350 T900 300 T1440 180 V650 H0Z" />
      </svg>
      <svg
        className="horizon horizon-mid"
        viewBox="0 0 1440 650"
        preserveAspectRatio="none"
      >
        <path d="M0 420 Q280 250 560 440 T1100 360 T1440 370 V650 H0Z" />
      </svg>
      <svg
        className="horizon horizon-near"
        viewBox="0 0 1440 650"
        preserveAspectRatio="none"
      >
        <path d="M0 540 Q250 370 590 550 T1120 470 T1440 510 V650 H0Z" />
      </svg>
      {precipitation && (
        <div
          className={`precipitation ${weather === "snow" ? "snowfall" : "rainfall"}`}
        >
          {Array.from({ length: weather === "snow" ? 32 : 42 }, (_, i) => (
            <i
              key={i}
              style={
                {
                  "--x": `${(i * 31 + 5) % 100}%`,
                  "--delay": `${-(i % 13) * 0.47}s`,
                  "--duration": `${weather === "snow" ? 9 + (i % 7) : 1.1 + (i % 5) * 0.17}s`,
                  "--drift": `${((i % 3) - 1) * 70}px`,
                } as CSSProperties
              }
            />
          ))}
        </div>
      )}
      {weather === "fog" && <div className="fog-bank" />}
      <div className="scene-grain" />
    </div>
  );
}
