"use client";

import { RefObject } from "react";
import { easeInOut, motion, useScroll, useTransform } from "framer-motion";

type Props = {
  contentRef: RefObject<HTMLDivElement | null>;
  color: string;
  location: string;
  temp: number;
  desc: string;
  high: number;
  low: number;
  degree: string;
};

export default function Header({
  contentRef,
  color = "",
  location = "",
  temp = 0,
  desc = "",
  high = 0,
  low = 0,
  degree = "",
}: Props) {
  const { scrollY } = useScroll({
    container: contentRef,
  });

  const y = useTransform(scrollY, [50, 100], [0, -20]);
  const height = useTransform(scrollY, [0, 100], ["12rem", "10rem"]);

  const tempOpacity = useTransform(scrollY, [80, 120], [1, 0], {
    ease: easeInOut,
  });

  const sunnyOpacity = useTransform(scrollY, [40, 80], [1, 0], {
    ease: easeInOut,
  });

  const highLowOpacity = useTransform(scrollY, [0, 40], [1, 0], {
    ease: easeInOut,
  });

  const compactOpacity = useTransform(scrollY, [100, 140], [0, 1], {
    ease: easeInOut,
  });

  return (
    <div className={`sticky top-0 left-0 right-0 z-10 w-full ${color}`}>
      <motion.div
        className="max-w-sm mx-auto flex flex-col items-center justify-center pt-16 font-medium"
        style={{ y, height }}
      >
        <h1 className="text-2xl text-center">{location}</h1>

        <div className="w-full flex flex-col items-center text-center">
          <motion.h1
            className="text-6xl font-extralight pt-1"
            style={{
              opacity: tempOpacity,
              height: 60,
            }}
          >
            {temp}
            {degree}
          </motion.h1>

          <motion.h3
            className="w-max"
            style={{
              opacity: sunnyOpacity,
              height: 24,
            }}
          >
            {desc}
          </motion.h3>

          <motion.div
            className="flex justify-center gap-2.5"
            style={{
              opacity: highLowOpacity,
              height: 24,
            }}
          >
            <p>
              H:{high}
              {degree}
            </p>
            <p>
              L:{low}
              {degree}
            </p>
          </motion.div>

          <motion.div
            className="flex justify-center items-center gap-2 min-w-32 text-white/60"
            style={{
              opacity: compactOpacity,
              height: 24,
              marginTop: -108,
            }}
          >
            <p>
              {temp}
              {degree}
            </p>
            <span>|</span>
            <p>{desc}</p>
          </motion.div>
        </div>
      </motion.div>
    </div>
  );
}
