"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";

export interface LoadingScreenProps {
  onComplete?: () => void;
}

const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

const HERO_ASSETS = [
  `${BASE_PATH}/tedex%20logo%20try.svg`,
  `${BASE_PATH}/herobg.webp`,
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
  const solidCoverRef = useRef<HTMLDivElement>(null);
  const leftCurtainRef = useRef<HTMLDivElement>(null);
  const rightCurtainRef = useRef<HTMLDivElement>(null);
  const lockupRef = useRef<HTMLDivElement>(null);
  const xBoxRef = useRef<HTMLDivElement>(null);
  const xFillRef = useRef<HTMLDivElement>(null);
  const tedRef = useRef<HTMLDivElement>(null);
  const vjcetRef = useRef<HTMLDivElement>(null);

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
    const isMobile = vw < 640;
    const isTablet = vw >= 640 && vw < 1024;

    // Solo X size during initial bottom-to-top load
    const xSoloW = isMobile ? 96 : isTablet ? 132 : 160;
    const xSoloH = Math.round(xSoloW * (1929 / 2145));

    // Settled superscript 'x' size matching TED (44 / 68 / 96px) so lockup reads TEDxVJCET
    const xSettledW = isMobile ? 28 : isTablet ? 44 : 62;
    const xSettledH = Math.round(xSettledW * (1929 / 2145));
    const xSettledY = isMobile ? -7 : isTablet ? -11 : -16;

    const ctx = gsap.context(() => {
      gsap.set(solidCoverRef.current, { autoAlpha: 1 });
      gsap.set([leftCurtainRef.current, rightCurtainRef.current], {
        xPercent: 0,
        force3D: true,
      });
      gsap.set(xBoxRef.current, { width: xSoloW, height: xSoloH, y: 0 });
      gsap.set(xFillRef.current, { clipPath: "inset(100% 0% 0% 0%)" });
      gsap.set(tedRef.current, {
        opacity: 0,
        x: isMobile ? 24 : 44,
        clipPath: "inset(0% 0% 0% 100%)",
      });
      gsap.set(vjcetRef.current, {
        opacity: 0,
        x: isMobile ? -24 : -44,
        clipPath: "inset(0% 100% 0% 0%)",
      });
      gsap.set(lockupRef.current, { opacity: 1 });

      const tl = gsap.timeline();

      // Stage 1: Untouched weird X bottom-to-top GSAP reveal on black
      tl.to(
        xFillRef.current,
        {
          clipPath: "inset(0% 0% 0% 0%)",
          duration: 0.95,
          ease: "power3.out",
        },
        0
      )
        // Stage 2: Untouched TED (left) & VJCET (right) slide out around superscript 'x' -> TEDxVJCET
        .to(
          xBoxRef.current,
          {
            width: xSettledW,
            height: xSettledH,
            y: xSettledY,
            duration: 0.58,
            ease: "expo.out",
          },
          0.9
        )
        .to(
          tedRef.current,
          {
            opacity: 1,
            x: 0,
            clipPath: "inset(0% 0% 0% 0%)",
            duration: 0.58,
            ease: "expo.out",
          },
          0.92
        )
        .to(
          vjcetRef.current,
          {
            opacity: 1,
            x: 0,
            clipPath: "inset(0% 0% 0% 0%)",
            duration: 0.58,
            ease: "expo.out",
          },
          0.92
        )
        // Hold TEDxVJCET cleanly for a moment; pause only if hero image is still downloading
        .add(() => {
          if (!assetsReady) {
            waitingToResume = true;
            tl.pause();
          }
        }, 1.88)
        // Stage 3A: Fade out weird x + TED + VJCET cleanly
        .to(
          lockupRef.current,
          {
            opacity: 0,
            duration: 0.36,
            ease: "power2.inOut",
          },
          1.88
        )
        // Stage 3B: Drop solid cover and split the black background from the middle
        .set(solidCoverRef.current, { autoAlpha: 0 }, 2.16)
        .to(
          leftCurtainRef.current,
          {
            xPercent: -102,
            duration: 0.88,
            ease: "expo.inOut",
          },
          2.16
        )
        .to(
          rightCurtainRef.current,
          {
            xPercent: 102,
            duration: 0.88,
            ease: "expo.inOut",
          },
          2.16
        )
        // Stage 4: Only after the hero section is fully revealed, trigger hero text GSAP reveals
        .add(() => {
          onCompleteRef.current?.();
          setIsDone(true);
        }, 3.04);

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
      className="fixed inset-0 z-[60] bg-transparent overflow-hidden select-none touch-none overscroll-none flex items-center justify-center"
    >
      {/* Split Black Curtains: part smoothly from the center seam to reveal LandingHero */}
      <div
        ref={leftCurtainRef}
        className="fixed inset-y-0 left-0 w-[52vw] bg-[#050505] z-10 will-change-transform"
      />
      <div
        ref={rightCurtainRef}
        className="fixed inset-y-0 right-0 w-[52vw] bg-[#050505] z-10 will-change-transform"
      />

      {/* Seamless solid black cover prevents any subpixel curtain seam before the split begins */}
      <div
        ref={solidCoverRef}
        className="fixed inset-0 bg-[#050505] z-[12] pointer-events-none"
      />

      {/* Centered TEDxVJCET Lockup (Inter 800/400 + tedex logo try.svg as superscript x) */}
      <div
        ref={lockupRef}
        className="relative z-20 w-screen grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-baseline will-change-opacity"
      >
        {/* Left Wing: TED */}
        <div className="min-w-0 flex justify-end items-baseline">
          <div ref={tedRef} className="shrink-0 opacity-0 will-change-transform">
            <span
              style={{
                fontFamily:
                  "var(--font-inter), 'Inter', 'Helvetica Neue', Arial, sans-serif",
              }}
              className="inline-block font-extrabold text-[#EB0028] tracking-[-0.03em] leading-[1.05] text-[44px] sm:text-[68px] lg:text-[96px] mr-[2px] sm:mr-[3px]"
            >
              TED
            </span>
          </div>
        </div>

        {/* Center X SVG */}
        <div
          ref={xBoxRef}
          className="relative flex items-center justify-center w-[96px] h-[86px] sm:w-[132px] sm:h-[119px] lg:w-[160px] lg:h-[144px] mx-[1px] sm:mx-[2px] will-change-transform"
        >
          <div
            ref={xFillRef}
            style={{ clipPath: "inset(100% 0% 0% 0%)" }}
            className="w-full h-full flex items-center justify-center will-change-[clip-path]"
          >
            <Image
              src={`${BASE_PATH}/tedex%20logo%20try.svg`}
              alt="TEDx Loading"
              width={715}
              height={643}
              priority
              unoptimized
              className="w-full h-full object-contain pointer-events-none select-none"
            />
          </div>
        </div>

        {/* Right Wing: VJCET */}
        <div className="min-w-0 flex justify-start items-baseline">
          <div ref={vjcetRef} className="shrink-0 opacity-0 will-change-transform">
            <span
              style={{
                fontFamily:
                  "var(--font-inter), 'Inter', 'Helvetica Neue', Arial, sans-serif",
              }}
              className="inline-block font-normal text-white tracking-[-0.03em] leading-[1.05] text-[44px] sm:text-[68px] lg:text-[96px] ml-[3px] sm:ml-[5px]"
            >
              VJCET
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
