"use client";

import { motion, AnimatePresence } from "framer-motion";

import Icon from "./ui/icon";

type Position = "bottom-right" | "bottom-left" | "top-right" | "top-left";

interface MenuButtonProps {
  className?: string;
  open: boolean;
  setOpen: () => void;
  position?: Position;
  icon: string;
}

export default function MenuButton({
  className,
  open,
  setOpen,
  position = "bottom-right",
  icon,
}: MenuButtonProps) {
  const positions: Record<Position, string> = {
    "bottom-right": "bottom-2 right-2",
    "bottom-left": "bottom-2 left-2",
    "top-right": "top-2 right-2",
    "top-left": "top-2 left-2",
  };

  const pos = positions[position];

  return (
    <AnimatePresence>
      <motion.div
        animate={{
          width: open ? 0 : 50,
        }}
        transition={{
          duration: 0.3,
          ease: [0.22, 1, 0.36, 1],
        }}
        className={`${className} fixed ${pos} z-20 shrink-0`}
      >
        <motion.button
          type="button"
          onClick={setOpen}
          aria-label="Open sidebar"
          title="Open sidebar"
          initial={{
            opacity: 0,
            scale: 0.9,
          }}
          animate={{
            opacity: open ? 0 : 1,
            scale: open ? 0.9 : 1,
          }}
          transition={{
            duration: 0.2,
            ease: [0.22, 1, 0.36, 1],
          }}
          whileTap={{
            scale: 1.1,
          }}
          className={[
            "liquid-glass",
            "flex size-11 shrink-0 cursor-pointer",
            "items-center justify-center",
            "rounded-full",
          ].join(" ")}
        >
          <Icon name={icon} />
        </motion.button>
      </motion.div>
    </AnimatePresence>
  );
}
