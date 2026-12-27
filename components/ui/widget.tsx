"use client";

import { ReactNode } from "react";
import Icon from "./icon";
import { Sunset } from "../icons";

interface WidgetProps {
  large?: boolean;
  className?: string;
  contentClassName?: string;
  icon: string;
  fill?: boolean;
  weight?: number;
  title: string;
  onClick?: () => void;
  children?: ReactNode;
}

export default function Widget({
  large = false,
  className = "",
  contentClassName = "",
  icon,
  fill = false,
  weight = 300,
  title,
  onClick = () => {},
  children,
}: WidgetProps) {
  return (
    <div
      className={`${className} w-full h-full ${!large ? "md:min-w-3xs md:max-w-3xs min-w-46 max-w-46 min-h-44 max-h-44" : ""} flex flex-col cursor-pointer bg-black/5 backdrop-blur-md rounded-3xl transition active:scale-[0.98]`}
      onClick={onClick}
    >
      <span className="sticky top-0 flex items-center gap-2 rounded-t-3xl p-4 py-3 text-sm text-white/40 tracking-normal">
        {title === "Sunset" ? (
          <Sunset size={18} color="rgba(255,255,255,0.4)" />
        ) : (
          <Icon
            name={icon}
            color="text-white/40"
            size={18}
            fill={fill}
            weight={weight}
          />
        )}
        {title.toUpperCase()}
      </span>

      <div
        className={`${contentClassName} h-full flex flex-col justify-between mx-4 pb-4`}
      >
        {children}
      </div>
    </div>
  );
}
