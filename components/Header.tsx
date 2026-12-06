"use client";

import { RefObject } from "react";
import { motion, useScroll, useTransform } from "framer-motion";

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
  const height = useTransform(scrollY, [0, 100], ["10rem", "6rem"]);
  const tempOpacity = useTransform(scrollY, [80, 120], [1, 0]);
  const sunnyOpacity = useTransform(scrollY, [40, 80], [1, 0]);
  const highLowOpacity = useTransform(scrollY, [0, 40], [1, 0]);
  const compactOpacity = useTransform(scrollY, [100, 140], [0, 1]);

  return (
    <div className={`sticky top-0 left-0 right-0 z-10 w-full ${color}`}>
      <motion.div
        className="max-w-sm mx-auto flex flex-col items-center justify-center pt-6 font-medium"
        style={{ y, height }}
      >
        <h1 className="text-3xl">{location}</h1>

        <div className="relative flex flex-col items-center">
          <motion.h1
            className="text-6xl font-extralight absolute pl-2"
            style={{ opacity: tempOpacity }}
          >
            {temp}
            {degree}
          </motion.h1>

          <motion.h3
            className="absolute top-15 w-max"
            style={{ opacity: sunnyOpacity }}
          >
            {desc}
          </motion.h3>

          <motion.div
            className="flex gap-2.5 absolute top-21"
            style={{ opacity: highLowOpacity }}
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
            className="flex gap-2 absolute top-0 min-w-32"
            style={{ opacity: compactOpacity }}
          >
            <p>
              {temp}
              {degree}
            </p>{" "}
            | <p>{desc}</p>
          </motion.div>
        </div>
      </motion.div>
    </div>
  );
}
