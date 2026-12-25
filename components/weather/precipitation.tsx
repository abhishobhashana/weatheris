"use client";

import { Map } from "../map";

interface Location {
  [key: string]: unknown;
}

interface PrecipitationProps {
  location?: Location;
  temp?: number;
}

export default function Precipitation({
  location = {},
  temp = 0,
}: PrecipitationProps) {
  return <Map location={location} temp={temp} />;
}
