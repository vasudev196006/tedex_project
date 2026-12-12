"use client";

import React from "react";
import Image from "next/image";

const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

/**
 * Shared hero background artwork (crimson classical temple & portal scene +
 * atmospheric vignettes) used by both LandingHero and LoadingScreen so the
 * intro zoom lands pixel-identical.
 */
export const HeroLayers: React.FC = () => {
  return (
    <>
      {/* Background Hero Scene (herobg.webp) */}
      <div className="absolute inset-0 w-full h-full pointer-events-none z-0 bg-[#050505]">
        <Image
          src={`${BASE_PATH}/herobg.webp`}
          alt="TEDx VJCET crimson portal and classical statue backdrop"
          fill
          priority
          unoptimized
          sizes="100vw"
          style={{ contentVisibility: "visible" }}
          className="w-full h-full object-cover object-[80%_50%] md:object-center pointer-events-none select-none"
        />
      </div>

      {/* Atmospheric depth lighting: Soft bottom blend for contrast and #050505 section transition */}
      <div className="absolute inset-x-0 bottom-0 h-44 sm:h-52 md:h-64 bg-gradient-to-t from-[#050505] via-[#050505]/65 to-transparent pointer-events-none z-25" />

      {/* Subtle top vignette for dramatic cinematic presence */}
      <div className="absolute inset-x-0 top-0 h-28 md:h-40 bg-gradient-to-b from-black/70 via-black/20 to-transparent pointer-events-none z-25" />
    </>
  );
};
