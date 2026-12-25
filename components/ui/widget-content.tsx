"use client";

import { ReactNode } from "react";

interface WidgetContentProps {
  value?: ReactNode;
  subValue?: ReactNode;
  degree?: ReactNode;
  description?: string;
  children?: ReactNode;
}

export default function WidgetContent({
  value,
  subValue,
  degree,
  description,
  children,
}: WidgetContentProps) {
  return (
    <>
      <div className="flex">
        <span className="text-3xl">
          {value}
          {degree}
        </span>
      </div>

      <span>{subValue}</span>

      {children}

      {description && (
        <span className="text-sm leading-none">{description}</span>
      )}
    </>
  );
}
