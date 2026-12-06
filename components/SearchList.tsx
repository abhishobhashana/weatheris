"use client";

import { motion } from "framer-motion";
import { useSelector } from "react-redux";
import Loader from "./ui/loader";

type Props = {
  className?: string;
  value?: string;
  result?: any[];
  loading?: boolean;
  onClick?: (v: any) => void;
};

export default function SearchList({
  className = "",
  value = "",
  result = [],
  loading = false,
  onClick = () => {},
}: Props) {
  const isSearchPanelOpen = useSelector(
    (state: any) => state?.main?.isSearchPanelOpen,
  );

  const hasInput = value.trim().length > 0;

  if (!hasInput || !isSearchPanelOpen) return null;

  return (
    <div
      className={`${className} w-full h-[calc(100vh-9.5rem)] flex overflow-auto ${
        loading || result.length === 0 ? "items-center justify-center" : ""
      }`}
    >
      {loading ? (
        <Loader />
      ) : result.length > 0 ? (
        <motion.div
          initial={{ scale: 0.98 }}
          animate={{ scale: 1 }}
          transition={{
            duration: 0.3,
            ease: "easeOut",
          }}
          className="w-full"
        >
          <span className="md:text-xs text-sm text-white/50 px-3">
            Search Results
          </span>

          {result.map((place, index) => (
            <div
              key={place?.place_id ?? index}
              className="w-full rounded-xl hover:bg-white/10 cursor-pointer"
              onClick={() => onClick(place)}
            >
              <span className="w-full flex px-3 py-2 whitespace-normal wrap-break-word">
                {place?.display_name}
              </span>
            </div>
          ))}
        </motion.div>
      ) : (
        <span className="w-full flex justify-center p-4 text-center text-white/50">
          No result found
        </span>
      )}
    </div>
  );
}
