"use client";

import type { ReactNode } from "react";
import { Monitor } from "lucide-react";
import { useDesktopViewport } from "@/hooks/useDesktopViewport";

const screenHeight = "h-full min-h-[calc(100dvh-7rem)] w-full md:min-h-[calc(100dvh-8rem)]";

export function DesktopRequiredGate({ children }: { children: ReactNode }) {
  const isDesktopViewport = useDesktopViewport();

  if (isDesktopViewport === null) {
    return <div aria-hidden="true" className={screenHeight} />;
  }

  if (!isDesktopViewport) {
    return (
      <section
        aria-labelledby="desktop-required-title"
        className={`grid ${screenHeight} place-items-center`}
      >
        <div className="w-full max-w-md rounded-cards border border-graphite bg-surface p-6 text-center shadow-[inset_0_0_0_1px_rgba(255,255,255,0.05)]">
          <Monitor aria-hidden="true" className="mx-auto size-6 text-muted-gray" />
          <h1 id="desktop-required-title" className="mt-4 text-2xl leading-8 font-semibold tracking-[-0.02em] text-bright-gray">
            Desktop Required
          </h1>
          <p className="mt-3 text-base leading-6 text-medium-gray">
            Please use a desktop or laptop to access the coding workspace. DSA practice and Playground are optimized for larger screens.
          </p>
        </div>
      </section>
    );
  }

  return children;
}
