"use client";

import data from "../../lib/data.json";

import DirectionArrow from "./directionArrow";
import Compass from "./compass";

interface WindProps {
  direction?: string | number;
  speed?: string | number;
  gusts?: string | number;
}

export default function Wind({
  direction = "",
  speed = "",
  gusts = "",
}: WindProps) {
  return (
    <>
      <div className="w-full h-full flex flex-col justify-between text-white/40 transition active:scale-[0.98]">
        <div
          className={`h-full min-h-12 flex items-center justify-between border-b border-white/20`}
        >
          <span className="text-white">{data.wind}</span>
          <span>{speed} m/s</span>
        </div>

        <div
          className={`h-full min-h-12 flex items-center justify-between border-b border-white/20`}
        >
          <span className="text-white">{data.gusts}</span>
          <span>{gusts} m/s</span>
        </div>

        <div className="h-full min-h-12 flex items-center justify-between">
          <span className="text-white">{data.direction}</span>
          <span>{direction}°</span>
        </div>
      </div>

      <div className="w-fit">
        <div className="relative w-full">
          <Compass />

          <div
            className="absolute inset-0"
            style={{
              maskImage:
                "radial-gradient(circle at center, transparent 0 36px, black 36px)",
              WebkitMaskImage:
                "radial-gradient(circle at center, transparent 0 36px, black 36px)",
            }}
          >
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2">
              <DirectionArrow rotate={Number(direction)} />
            </div>
          </div>

          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 size-20 bg-transparent rounded-full shadow-xs">
            <div className="h-full flex flex-col items-center justify-center gap-1 text-white">
              <span className="text-xl font-medium leading-none">{speed}</span>
              <span className="font-light text-sm leading-none">m/s</span>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
