"use client";

interface CircularGaugeProps {
  size?: number;
  strokeWidth?: number;
  ticks?: number;
  tickLength?: number;
  activeTickLength?: number;
  activeTickColor?: string;
  minHpa?: number;
  maxHpa?: number;
  value?: number;
  dotWidth?: number;
  dotHeight?: number;
  dotColor?: string;
  dotRadius?: number;
}

const CircularGauge = ({
  size = 200,
  strokeWidth = 10,
  ticks = 30,
  tickLength = 10,
  activeTickLength = 8,
  activeTickColor = "#fff",
  minHpa = 950,
  maxHpa = 1050,
  value = 1000,
  dotWidth = 12,
  dotHeight = 6,
  dotColor = "#2196f3",
  dotRadius = 4,
}: CircularGaugeProps) => {
  const tickColor = "rgba(255, 255, 255, 0.40)";
  const center = size / 2;
  const radius = center - strokeWidth;

  const startAngle = 140;
  const endAngle = 400;

  const arcDegrees = endAngle - startAngle;
  const degreesPerTick = ticks > 1 ? arcDegrees / (ticks - 1) : 0;

  // Normalize value between 0 and 100
  const normalizedValue =
    maxHpa > minHpa
      ? Math.max(0, Math.min(100, ((value - minHpa) / (maxHpa - minHpa)) * 100))
      : 0;

  // Dot position
  const angleDeg = startAngle + (normalizedValue / 100) * arcDegrees;

  const angleRad = (angleDeg * Math.PI) / 180;

  const dotX = center + radius * Math.cos(angleRad);
  const dotY = center + radius * Math.sin(angleRad);

  const dotRotation = angleDeg - 90;

  // Active tick
  const activeTickIndex = Math.round((normalizedValue / 100) * (ticks - 1));

  // Generate ticks
  const tickLines = Array.from({ length: Math.max(0, ticks) }, (_, i) => {
    const tickAngleDeg = startAngle + i * degreesPerTick;
    const tickAngleRad = (tickAngleDeg * Math.PI) / 180;

    const isActive = i === activeTickIndex;

    const currentTickLength = isActive ? activeTickLength : tickLength;

    const x1 = center + radius * Math.cos(tickAngleRad);
    const y1 = center + radius * Math.sin(tickAngleRad);

    const x2 = center + (radius - currentTickLength) * Math.cos(tickAngleRad);

    const y2 = center + (radius - currentTickLength) * Math.sin(tickAngleRad);

    return (
      <line
        key={i}
        x1={x1}
        y1={y1}
        x2={x2}
        y2={y2}
        stroke={isActive ? activeTickColor : tickColor}
        strokeWidth={isActive ? 4 : 2}
        strokeLinecap="round"
        filter={isActive ? "url(#gauge-glow)" : undefined}
      />
    );
  });

  // Labels
  const labelRadius = radius - 10;

  const lowAngleRad = (startAngle * Math.PI) / 180;
  const highAngleRad = (endAngle * Math.PI) / 180;

  const lowX = center + labelRadius * Math.cos(lowAngleRad);
  const lowY = center + labelRadius * Math.sin(lowAngleRad) + 25;

  const highX = center + labelRadius * Math.cos(highAngleRad);
  const highY = center + labelRadius * Math.sin(highAngleRad) + 25;

  return (
    <svg
      width={size}
      height={size / 2 + strokeWidth * 3}
      viewBox={`0 0 ${size} ${size / 2 + strokeWidth * 3}`}
      xmlns="http://www.w3.org/2000/svg"
      className="-mt-6"
    >
      <defs>
        <filter id="gauge-glow" height="300%" width="300%" x="-100%" y="-100%">
          <feDropShadow
            dx="0"
            dy="0"
            stdDeviation="2"
            floodColor={activeTickColor}
            floodOpacity="0.9"
          />
        </filter>
      </defs>

      {/* Ticks */}
      {tickLines}

      {/* Indicator dot */}
      <rect
        x={dotX - dotWidth / 1.4}
        y={dotY - dotHeight / 1.4}
        width={dotWidth}
        height={dotHeight}
        fill={dotColor}
        rx={dotRadius}
        ry={dotRadius}
        transform={`rotate(${dotRotation} ${dotX} ${dotY})`}
      />

      {/* Value */}
      <text
        x={center}
        y={center}
        fontSize="1.2rem"
        fontWeight="500"
        textAnchor="middle"
        fill={dotColor}
      >
        {value}
      </text>

      {/* Unit */}
      <text
        x={center}
        y={center + 20}
        fontSize="0.875rem"
        fontWeight="400"
        textAnchor="middle"
        fill={dotColor}
      >
        hPa
      </text>

      {/* Low label */}
      <text
        x={lowX}
        y={lowY}
        fontSize="0.875rem"
        fontWeight="400"
        textAnchor="middle"
        fill={dotColor}
      >
        Low
      </text>

      {/* High label */}
      <text
        x={highX}
        y={highY}
        fontSize="0.875rem"
        fontWeight="400"
        textAnchor="middle"
        fill={dotColor}
      >
        High
      </text>
    </svg>
  );
};

export default CircularGauge;
