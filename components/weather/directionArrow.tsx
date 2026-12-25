"use client";

interface DirectionArrowProps {
  rotate?: number | string;
}

export default function DirectionArrow({ rotate = 0 }: DirectionArrowProps) {
  const correctedRotation = (Number(rotate) + 180) % 360;
  return (
    <svg
      width="63"
      height="119"
      viewBox="0 0 65 119"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      style={{
        transform: `rotate(${correctedRotation}deg)`,
        transformOrigin: "center",
      }}
    >
      <path
        d="M32.0091 0.153429C32.1236 -0.0513059 32.419 -0.0513059 32.5335 0.153429L39.0784 11.8556C39.1686 12.0167 39.0111 12.2035 38.8372 12.1417L33.2815 10.1544V30.5528H31.262V10.1544L25.7063 12.1417C25.5323 12.2039 25.3739 12.0169 25.4642 11.8556L32.0091 0.153429Z"
        fill="white"
      />
      <path
        d="M32.2715 108.885C35.0646 108.885 37.3291 111.149 37.3291 113.943C37.329 116.736 35.0645 119 32.2715 119C29.4783 119 27.214 116.736 27.2139 113.943C27.2139 111.149 29.4782 108.885 32.2715 108.885Z"
        fill="white"
      />
      <rect
        x="31.2627"
        y="12.9753"
        width="2.01934"
        height="95.9188"
        fill="white"
      />
    </svg>
  );
}
