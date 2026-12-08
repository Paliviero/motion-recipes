"use client";

import { useEffect, useLayoutEffect, useRef } from "react";
import { initStatsReveal, type StatsRevealOptions } from "./stats-reveal-core";
import "./stats-reveal.css";

// useLayoutEffect on the client (no flash), useEffect on the server (no warning).
const useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

export type Stat = {
  value: number; // the number it counts up to
  suffix?: string; // "+", "%", "k" ...
  label: string; // short mono caption under the number
};

type Props = {
  /** Order = reveal order = top-left, top-right, bottom-left, bottom-right */
  stats: [Stat, Stat, Stat, Stat];
  eyebrow?: string;
  heading: string;
  body: string;
  signature?: string;
  /** Giant outlined word in the background */
  ghostText?: string;
  id?: string;
  options?: StatsRevealOptions;
};

export default function StatsReveal({
  stats,
  eyebrow = "By the numbers",
  heading,
  body,
  signature,
  ghostText,
  id = "stats-reveal",
  options,
}: Props) {
  const rootRef = useRef<HTMLElement>(null);
  const positions = ["tl", "tr", "bl", "br"] as const;

  useIsoLayoutEffect(() => {
    if (!rootRef.current) return;
    // initStatsReveal returns its own cleanup, which also handles React StrictMode's double-mount.
    return initStatsReveal(rootRef.current, options);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <section ref={rootRef} className="sr-root" aria-labelledby={`${id}-title`}>
      <div className="sr-stage" data-sr-stage>
        {ghostText ? (
          <div className="sr-ghost" data-sr-ghost aria-hidden="true">
            {ghostText}
          </div>
        ) : null}

        {/* Connector lines: geometry is written by JS from the measured layout */}
        <svg className="sr-lines" data-sr-lines aria-hidden="true" focusable="false">
          {positions.map((p) => (
            <g key={p}>
              <path data-sr-path={p} />
              <circle data-sr-dot={p} />
            </g>
          ))}
        </svg>

        <dl className="sr-stats">
          {stats.map((s, i) => (
            <div className="sr-stat" data-sr-stat={positions[i]} key={s.label}>
              {/* dt first (valid HTML); CSS `order` puts the number visually on top */}
              <dt className="sr-stat__label">
                <span className="sr-only">
                  {s.value}
                  {s.suffix}{" "}
                </span>
                {s.label}
              </dt>
              <dd className="sr-stat__num">
                {/* Animated text is hidden from AT; the real value is read from the label instead */}
                <span data-sr-count data-target={s.value} data-suffix={s.suffix ?? ""} aria-hidden="true">
                  {s.value}
                  {s.suffix}
                </span>
              </dd>
            </div>
          ))}
        </dl>

        <div className="sr-arch" data-sr-arch>
          <div className="sr-arch__content">
            <p className="sr-eyebrow">• {eyebrow}</p>
            <h2 className="sr-heading" id={`${id}-title`}>
              {heading}
            </h2>
            <p className="sr-body">{body}</p>
            {signature ? <p className="sr-signature">{signature}</p> : null}
          </div>
        </div>
      </div>
    </section>
  );
}
