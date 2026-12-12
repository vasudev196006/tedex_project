"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { HeroLayers } from "@/app/components/sections/HeroLayers";

export interface LoadingScreenProps {
  onComplete?: () => void;
}

const HERO_ASSETS = [
  "/tedex%20logo%20try.svg",
  "/vjcet-main-1.png",
];

function preloadAssets(urls: string[], timeoutMs = 1800): Promise<void> {
  if (typeof window === "undefined") return Promise.resolve();

  const loaders = urls.map(
    (src) =>
      new Promise<void>((resolve) => {
        const img = new window.Image();
        img.onload = () => {
          if (typeof img.decode === "function") {
            img.decode().catch(() => undefined).finally(resolve);
          } else {
            resolve();
          }
        };
        img.onerror = () => resolve();
        img.src = src;
        if (img.complete) {
          resolve();
        }
      })
  );

  const timeout = new Promise<void>((resolve) => {
    window.setTimeout(resolve, timeoutMs);
  });

  return Promise.race([Promise.all(loaders).then(() => undefined), timeout]);
}

export const LoadingScreen: React.FC<LoadingScreenProps> = ({ onComplete }) => {
  const [isDone, setIsDone] = useState(false);

  const overlayRef = useRef<HTMLDivElement>(null);
  const portalRef = useRef<HTMLDivElement>(null);
  const xLeftRef = useRef<HTMLDivElement>(null);
  const xRightRef = useRef<HTMLDivElement>(null);
  const xFillLeftRef = useRef<HTMLDivElement>(null);
  const xFillRightRef = useRef<HTMLDivElement>(null);
  const tedRef = useRef<HTMLDivElement>(null);
  const vjcetRef = useRef<HTMLDivElement>(null);
  const heroCanvasRef = useRef<HTMLDivElement>(null);

  const onCompleteRef = useRef(onComplete);
  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    if (typeof window === "undefined") return;

    const prefersReducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    if (prefersReducedMotion) {
      gsap.set(overlayRef.current, { autoAlpha: 0 });
      const rafId = window.requestAnimationFrame(() => {
        onCompleteRef.current?.();
        setIsDone(true);
      });
      return () => window.cancelAnimationFrame(rafId);
    }

    let cancelled = false;
    let assetsReady = false;
    let waitingToResume = false;

    const vw = window.innerWidth;
    const vh = window.innerHeight;
    const isMobile = vw < 640;
    const isTablet = vw >= 640 && vw < 1024;

    // Even-width X dimensions matching tedex logo try.svg aspect ratio (2145 / 1929)
    const xW = isMobile ? 112 : isTablet ? 148 : 176;
    const xH = Math.round(xW * (1929 / 2145));
    const halfXW = xW / 2;

    // Square hero portal frame between TED (left) and VJCET (right), matching reference video
    const squareSize = isMobile
      ? Math.min(128, Math.round(vw * 0.34))
      : isTablet
      ? Math.min(180, Math.round(vw * 0.24))
      : Math.min(216, Math.round(vw * 0.16));

    // Focus the square portal onto the glowing sunset + campus roofline before zooming out to 100%
    const initialHeroScale = Math.max(squareSize / vw, squareSize / vh) * 1.45;
    const initialHeroY = Math.round(squareSize * 0.1);

    const ctx = gsap.context(() => {
      gsap.set(portalRef.current, { width: 0, height: xH });
      gsap.set([xLeftRef.current, xRightRef.current], {
        width: halfXW,
        height: xH,
      });
      gsap.set(xLeftRef.current, { marginRight: -1 });
      gsap.set([xFillLeftRef.current, xFillRightRef.current], {
        clipPath: "inset(100% 0% 0% 0%)",
      });
      gsap.set(tedRef.current, { opacity: 0, x: isMobile ? 18 : 28 });
      gsap.set(vjcetRef.current, { opacity: 0, x: isMobile ? -18 : -28 });
      gsap.set(heroCanvasRef.current, {
        scale: initialHeroScale,
        y: initialHeroY,
        transformOrigin: "center center",
        force3D: true,
      });

      const tl = gsap.timeline();

      // Stage 1: Deliberate bottom-to-top GSAP reveal of the X on black
      tl.to(
        [xFillLeftRef.current, xFillRightRef.current],
        {
          clipPath: "inset(0% 0% 0% 0%)",
          duration: 1.15,
          ease: "power2.inOut",
        },
        0
      )
        // Pause only if hero image is still downloading when the split begins
        .add(() => {
          if (!assetsReady) {
            waitingToResume = true;
            tl.pause();
          }
        }, 1.15)
        // Stage 2: Split X halves outward so the hero square opens cleanly from the center seam
        .to(
          portalRef.current,
          {
            width: squareSize,
            height: squareSize,
            duration: 0.58,
            ease: "expo.inOut",
          },
          1.1
        )
        .to(
          xLeftRef.current,
          {
            width: 0,
            marginRight: 0,
            opacity: 0,
            duration: 0.36,
            ease: "power2.inOut",
          },
          1.12
        )
        .to(
          xRightRef.current,
          {
            width: 0,
            opacity: 0,
            duration: 0.36,
            ease: "power2.inOut",
          },
          1.12
        )
        .to(
          tedRef.current,
          {
            opacity: 1,
            x: 0,
            duration: 0.52,
            ease: "expo.out",
          },
          1.16
        )
        .to(
          vjcetRef.current,
          {
            opacity: 1,
            x: 0,
            duration: 0.52,
            ease: "expo.out",
          },
          1.16
        )
        // Stage 3: Zoom the square hero portal out to fill the full viewport
        .to(
          portalRef.current,
          {
            width: "100vw",
            height: "100dvh",
            duration: 0.72,
            ease: "expo.inOut",
          },
          1.82
        )
        .to(
          heroCanvasRef.current,
          {
            scale: 1,
            y: 0,
            duration: 0.72,
            ease: "expo.inOut",
          },
          1.82
        )
        .to(
          [tedRef.current, vjcetRef.current],
          {
            opacity: 0,
            duration: 0.28,
            ease: "power2.in",
          },
          1.86
        )
        // Stage 4: Instant pixel-identical handoff so bottom-left text reveal starts immediately
        .add(() => {
          onCompleteRef.current?.();
          setIsDone(true);
        }, 2.54);

      preloadAssets(HERO_ASSETS).then(() => {
        if (cancelled) return;
        assetsReady = true;
        if (waitingToResume) {
          waitingToResume = false;
          tl.resume();
        }
      });
    }, overlayRef);

    return () => {
      cancelled = true;
      ctx.revert();
    };
  }, []);

  if (isDone) return null;

  return (
    <div
      ref={overlayRef}
      aria-hidden="true"
      className="fixed inset-0 z-[60] bg-[#050505] overflow-hidden select-none touch-none overscroll-none flex items-center justify-center"
    >
      {/* 3-column grid keeps the expanding center hero portal dead-center between splitting wings */}
      <div className="w-screen h-dvh grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center overflow-hidden">
        {/* Left Wing: TED + Left Half of Splitting X */}
        <div className="min-w-0 flex justify-end items-center">
          <div ref={tedRef} className="shrink-0 opacity-0 will-change-transform">
            <span
              style={{
                fontFamily:
                  "var(--font-inter), 'Inter', 'Helvetica Neue', Arial, sans-serif",
              }}
              className="inline-block font-extrabold text-[#EB0028] tracking-[-0.03em] leading-none text-2xl sm:text-4xl md:text-5xl mr-3 sm:mr-5 md:mr-7"
            >
              TED
            </span>
          </div>

          <div
            ref={xLeftRef}
            className="relative shrink-0 overflow-hidden w-[56px] h-[101px] sm:w-[74px] sm:h-[133px] lg:w-[88px] lg:h-[158px]"
          >
            <div
              ref={xFillLeftRef}
              style={{ clipPath: "inset(100% 0% 0% 0%)" }}
              className="absolute inset-y-0 left-0 w-[112px] h-[101px] sm:w-[148px] sm:h-[133px] lg:w-[176px] lg:h-[158px] will-change-[clip-path]"
            >
              <Image
                src="/tedex%20logo%20try.svg"
                alt="TEDx Loading"
                width={715}
                height={643}
                priority
                unoptimized
                className="w-full h-full object-contain pointer-events-none select-none"
              />
            </div>
          </div>
        </div>

        {/* Center Portal: Opens directly between the splitting halves of the X */}
        <div
          ref={portalRef}
          className="relative w-0 h-[101px] sm:h-[133px] lg:h-[158px] flex items-center justify-center overflow-hidden bg-[#050505]"
        >
          <div
            ref={heroCanvasRef}
            className="relative w-screen h-dvh min-h-[600px] shrink-0 overflow-hidden bg-[#050505] flex items-center justify-center will-change-transform"
          >
            <HeroLayers />
          </div>
        </div>

        {/* Right Wing: Right Half of Splitting X + VJCET */}
        <div className="min-w-0 flex justify-start items-center">
          <div
            ref={xRightRef}
            className="relative shrink-0 overflow-hidden w-[56px] h-[101px] sm:w-[74px] sm:h-[133px] lg:w-[88px] lg:h-[158px]"
          >
            <div
              ref={xFillRightRef}
              style={{ clipPath: "inset(100% 0% 0% 0%)" }}
              className="absolute inset-y-0 right-0 w-[112px] h-[101px] sm:w-[148px] sm:h-[133px] lg:w-[176px] lg:h-[158px] will-change-[clip-path]"
            >
              <Image
                src="/tedex%20logo%20try.svg"
                alt=""
                width={715}
                height={643}
                priority
                unoptimized
                className="w-full h-full object-contain pointer-events-none select-none"
              />
            </div>
          </div>

          <div ref={vjcetRef} className="shrink-0 opacity-0 will-change-transform">
            <span
              style={{
                fontFamily:
                  "var(--font-inter), 'Inter', 'Helvetica Neue', Arial, sans-serif",
              }}
              className="inline-block font-normal text-white tracking-[-0.03em] leading-none text-2xl sm:text-4xl md:text-5xl ml-3 sm:ml-5 md:ml-7"
            >
              VJCET
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
