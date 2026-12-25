"use client";

import { useEffect, useRef } from "react";

import * as maplibregl from "maplibre-gl";
import type { Map as MapLibreMap } from "maplibre-gl";

maplibregl.setWorkerUrl(
  new URL(
    "maplibre-gl/dist/maplibre-gl-worker.mjs",
    import.meta.url,
  ).toString(),
);

interface Location {
  lat?: number;
  lng?: number;
}

interface MapsProps {
  location?: Location;
  temp?: number;
}

const Maps = ({ location = {}, temp = 0 }: MapsProps) => {
  const mapContainer = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const markerRef = useRef<maplibregl.Marker | null>(null);

  const lat = location.lat ?? 0;
  const lng = location.lng ?? 0;

  useEffect(() => {
    if (!mapContainer.current || mapRef.current) return;

    const map = new maplibregl.Map({
      container: mapContainer.current,
      style: "/map-styles/default.json",
      center: [lng, lat],
      zoom: 5,
      minZoom: 4,
      maxZoom: 16,
      maxBounds: [
        [-180, -90],
        [180, 90],
      ],
    });

    mapRef.current = map;

    map.on("load", async () => {
      await document.fonts.load("400 16px Inter");
      await document.fonts.load("500 16px Inter");
      await document.fonts.load("600 16px Inter");
      await document.fonts.load("700 16px Inter");

      await document.fonts.ready;

      const style = map.getStyle();

      if (!style?.layers) {
        console.error("Map style or layers not loaded");
        return;
      }

      style.layers.forEach((layer) => {
        if (layer.type === "symbol" && layer.layout?.["text-field"]) {
          map.setLayoutProperty(layer.id, "text-font", ["Inter"]);
        }
      });
    });

    map.on("load", () => {
      const markerElement = document.createElement("div");

      markerElement.className =
        "flex size-12 items-center justify-center rounded-full border-2 border-white bg-background-tertiary text-center text-xl font-semibold font-sans shadow-lg backdrop-blur-md shadow-md";

      markerElement.textContent = String(temp);

      markerRef.current = new maplibregl.Marker({
        element: markerElement,
        anchor: "center",
      })
        .setLngLat([lng, lat])
        .addTo(map);
    });

    return () => {
      markerRef.current?.remove();
      markerRef.current = null;

      map.remove();
      mapRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;

    if (!map) return;

    map.flyTo({
      center: [lng, lat],
      zoom: 9,
      duration: 1500,
      essential: true,
    });

    markerRef.current?.setLngLat([lng, lat]);
  }, [lat, lng]);

  useEffect(() => {
    if (!markerRef.current) return;

    markerRef.current.getElement().textContent = String(temp);
  }, [temp]);

  return (
    <div
      ref={mapContainer}
      className="h-full w-full overflow-hidden rounded-lg"
    />
  );
};

export default Maps;
