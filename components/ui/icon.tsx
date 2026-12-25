"use client";

type IconProps = {
  name: string | undefined;
  size?: number;
  fill?: boolean;
  weight?: number;
  color?: string;
  className?: string;
};

export default function Icon({
  name,
  size = 23,
  fill = false,
  weight = 300,
  color = "text-white",
  className = "",
}: IconProps) {
  return (
    <span
      className={`material-symbols-rounded flex items-center justify-center leading-none ${color} ${className}`}
      style={{
        fontSize: `${size}px`,
        fontVariationSettings: `'FILL' ${fill ? 1 : 0}, 'wght' ${weight}, 'GRAD' 0, 'opsz' 23`,
      }}
      aria-hidden="true"
    >
      {name}
    </span>
  );
}
