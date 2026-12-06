"use client";

import { motion } from "framer-motion";
import { ReactNode } from "react";

interface GridContainerProps {
  open: boolean;
  children?: ReactNode;
}

export default function GridContainer({ open, children }: GridContainerProps) {
  return (
    <motion.div
      key={open ? "open" : "closed"}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
    >
      <motion.div
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        transition={{ duration: 0.5 }}
        viewport={{ once: true }}
        className="p-6 rounded-xl shadow-sm"
      >
        {children}
      </motion.div>
    </motion.div>
  );
}
