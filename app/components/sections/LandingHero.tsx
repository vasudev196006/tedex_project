"use client";

import React, { useRef, useEffect } from "react";
import gsap from "gsap";
import { HeroLayers } from "./HeroLayers";

export interface LandingHeroProps {
  onContainerRefReady?: (ref: React.RefObject<HTMLDivElement | null>) => void;
  onLoadStateChange?: (isLoaded: boolean) => void;
  scrollContainerRef?: React.RefObject<HTMLDivElement | null>;
  isIntroComplete?: boolean;
}

const GLYPHS = [
  { char: "T", cls: "is-ted" },
  { char: "E", cls: "is-ted" },
  { char: "D", cls: "is-ted" },
  { char: "x", cls: "is-x", maskCls: "is-x" },
  { char: "V", cls: "is-vjcet" },
  { char: "J", cls: "is-vjcet" },
  { char: "C", cls: "is-vjcet" },
  { char: "E", cls: "is-vjcet" },
  { char: "T", cls: "is-vjcet" },
] as const;

export const LandingHero: React.FC<LandingHeroProps> = ({
  onContainerRefReady,
  onLoadStateChange,
  isIntroComplete = true,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);

  // Notify parent of container ref ready
  useEffect(() => {
    if (onContainerRefReady && containerRef.current) {
      onContainerRefReady(containerRef);
    }
    if (isIntroComplete) {
      onLoadStateChange?.(true);
    }
  }, [onContainerRefReady, onLoadStateChange, isIntroComplete]);

  // Smooth, GPU-composited masked slide-up reveal right after hero zoom settles
  useEffect(() => {
    if (!isIntroComplete || !titleRef.current) return;

    const chars = titleRef.current.querySelectorAll<HTMLElement>(".char");
    if (!chars.length) return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;

    const ctx = gsap.context(() => {
      if (prefersReducedMotion) {
        gsap.set(chars, { yPercent: 0 });
        return;
      }

      gsap.fromTo(
        chars,
        { y: 0, yPercent: 115 },
        {
          y: 0,
          yPercent: 0,
          duration: 0.42,
          stagger: 0.018,
          delay: 0.04,
          ease: "expo.out",
          force3D: true,
        }
      );
    }, titleRef);

    return () => {
      ctx.revert();
    };
  }, [isIntroComplete]);

  return (
    <div
      ref={containerRef}
      className="relative w-full h-dvh min-h-[600px] overflow-hidden bg-[#050505] flex items-end justify-start select-none"
    >
      <HeroLayers />

      {/* Bottom-Left Masked Hero Title Reveal */}
      <div className="relative z-30 w-full px-5 pb-24 md:p-[clamp(20px,4vw,48px)] pointer-events-none">
        <h1
          ref={titleRef}
          aria-label="TEDxVJCET"
          className="hero-title"
        >
          {GLYPHS.map((item, index) => (
            <span
              key={`${item.char}-${index}`}
              aria-hidden="true"
              className={`char-mask${"maskCls" in item && item.maskCls ? ` ${item.maskCls}` : ""}`}
            >
              <span className={`char ${item.cls}`}>{item.char}</span>
            </span>
          ))}
        </h1>
      </div>
    </div>
  );
};

export default LandingHero;
