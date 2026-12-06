"use client";

import { useEffect, useRef } from "react";

import { motion } from "framer-motion";
import Lenis from "lenis";

import SearchField from "./searchField";
import ActionButton from "./action-button";
import { List } from "./list";

type Props = {
  isOpen: boolean;
  setIsOpen: (v: boolean) => void;
  weatherLocations: [];
};

export default function Sidebar({
  isOpen,
  setIsOpen,
  weatherLocations,
}: Props) {
  const sidebarRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!sidebarRef.current) return;

    const wrapper = sidebarRef.current;
    const content = wrapper.firstElementChild as HTMLElement;

    const lenis = new Lenis({
      wrapper,
      content,
      smoothWheel: true,
    });

    let rafId: number;
    const raf = (time: number) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };

    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, []);

  return (
    <motion.aside
      animate={{ x: isOpen ? 0 : "-110%" }}
      transition={{ type: "spring", stiffness: 200, damping: 25 }}
      className={[
        "fixed inset-0 z-50",
        "bg-black/20",
        "h-auto",
        "w-full md:w-76 lg:w-92",
      ].join(" ")}
    >
      <div className="flex h-full flex-col p-2.5">
        {/* Header */}
        <div className="flex shrink-0 items-center justify-between">
          <h2 className="text-2xl font-semibold">Weatheris</h2>

          <ActionButton
            icon="thumbnail_bar"
            label="Close sidebar"
            onClick={() => setIsOpen(false)}
          />
        </div>

        <div className="mt-6 flex flex-col gap-0.5 space-y-2">
          <SearchField />
          <List items={weatherLocations} />
        </div>
      </div>
    </motion.aside>
  );
}
