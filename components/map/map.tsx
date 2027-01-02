"use client";

import { useEffect, useRef, useState } from "react";

import * as maplibregl from "maplibre-gl";
import type { CustomLayerInterface, Map as MapLibreMap } from "maplibre-gl";
import { useDispatch, useSelector } from "react-redux";
import type { AppDispatch, RootState } from "@/redux/store";
import { setWeatherMapModelRun } from "@/redux/features/mainSlice";
import Loader from "@/components/ui/loader";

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
  windSpeed?: number;
  lowTemp?: number;
  highTemp?: number;
  weatherLayer?: "wind" | "condition" | "precipitation";
  onWeatherLayerLoadingChange?: (loading: boolean) => void;
}

interface ModelRun {
  referenceTime: string;
  validTime: string;
  fetchedAt: number;
}

interface WeatherGpuLayer extends CustomLayerInterface {
  setUrl: (url: string, signal?: AbortSignal) => Promise<void>;
  setOpacity: (opacity: number) => void;

  settings: {
    colorScales: Record<string, any>;
    [key: string]: any;
  };

  setSettings: (settings: WeatherGpuLayer["settings"]) => void;

  setParticles: (
    config:
      | {
          count: number;
          sizePx: number;
          color: [number, number, number];
          opacity: number;
          speedPxPerSec: number;
          fadeOpacity?: number;
          maxAgeSec?: number;
        }
      | undefined,
  ) => void;
}

interface WeatherGpuModule {
  WeatherGpuLayer: new (options: {
    id: string;
    opacity: number;
    drawRaster?: boolean;
  }) => WeatherGpuLayer;
}

let weatherGpuModulePromise: Promise<WeatherGpuModule> | null = null;
let weatherMapRunPromise: Promise<ModelRun> | null = null;

const preconnect = (origin: string) => {
  if (document.querySelector(`link[rel="preconnect"][href="${origin}"]`))
    return;
  const link = document.createElement("link");
  link.rel = "preconnect";
  link.href = origin;
  link.crossOrigin = "anonymous";
  document.head.append(link);
};

const loadWeatherGpuModule = () => {
  if (!weatherGpuModulePromise) {
    preconnect("https://unpkg.com");
    const importRemoteModule = new Function("url", "return import(url)") as (
      url: string,
    ) => Promise<WeatherGpuModule>;
    weatherGpuModulePromise = importRemoteModule(
      "https://unpkg.com/@openmeteo/weather-map-layer@0.4.0/dist/gpu.mjs",
    );
  }

  return weatherGpuModulePromise;
};

const getModelRun = async (cached: ModelRun | null): Promise<ModelRun> => {
  if (cached && Date.now() - cached.fetchedAt < 60 * 60 * 1000) return cached;
  if (weatherMapRunPromise) return weatherMapRunPromise;

  preconnect("https://openmeteo.s3.amazonaws.com");
  weatherMapRunPromise = (async () => {
    const response = await fetch(
      "https://openmeteo.s3.amazonaws.com/data_spatial/ecmwf_ifs/latest.json",
      { cache: "no-store" },
    );
    if (!response.ok)
      throw new Error("Unable to load the Open-Meteo map time.");

    const metadata = (await response.json()) as {
      reference_time?: string;
      valid_times?: string[];
    };
    const validTimes = metadata.valid_times ?? [];
    if (!metadata.reference_time || !validTimes.length) {
      throw new Error("Open-Meteo returned no hourly map times.");
    }

    const now = Date.now();
    const validTime = validTimes.reduce((closest, candidate) =>
      Math.abs(Date.parse(candidate) - now) <
      Math.abs(Date.parse(closest) - now)
        ? candidate
        : closest,
    );

    return {
      referenceTime: metadata.reference_time,
      validTime,
      fetchedAt: now,
    };
  })();

  try {
    return await weatherMapRunPromise;
  } finally {
    weatherMapRunPromise = null;
  }
};

const formatModelFilePath = (run: ModelRun) => {
  const reference = new Date(run.referenceTime);
  const valid = new Date(run.validTime);
  const parts = (date: Date) => ({
    year: date.getUTCFullYear(),
    month: String(date.getUTCMonth() + 1).padStart(2, "0"),
    day: String(date.getUTCDate()).padStart(2, "0"),
    hour: String(date.getUTCHours()).padStart(2, "0"),
  });
  const ref = parts(reference);
  const time = parts(valid);

  return `${ref.year}/${ref.month}/${ref.day}/${ref.hour}00Z/${time.year}-${time.month}-${time.day}T${time.hour}00.om`;
};

const renderMarker = (
  element: HTMLElement,
  layer: MapsProps["weatherLayer"],
  temp: number,
  windSpeed: number,
  lowTemp: number,
  highTemp: number,
) => {
  element.replaceChildren();

  if (layer === "wind") {
    element.className =
      "size-12 flex items-center justify-center rounded-full border-2 border-white bg-accent p-2 text-center text-xl font-semibold font-sans shadow-md backdrop-blur-md shadow-md";
    element.textContent = `${Math.round(windSpeed)}`;
    return;
  }

  if (layer === "condition") {
    element.className =
      "w-fit flex flex-col items-center justify-center rounded-2xl border border-white bg-background-secondary/80 p-2 text-text font-sans shadow-md backdrop-blur-xl";

    const main = document.createElement("span");
    main.className = "text-xl font-semibold";
    main.textContent = `${Math.round(temp)}°`;

    const details = document.createElement("div");
    details.className = "flex items-center justify-center gap-1";

    [lowTemp, highTemp].forEach((value) => {
      const item = document.createElement("span");
      item.className = "text-xs text-text-secondary";
      item.textContent = `${Math.round(value)}°`;
      details.append(item);
    });

    element.append(main, details);
    return;
  }

  element.className =
    "size-12 flex items-center justify-center rounded-full border-2 border-white bg-background-tertiary p-2 text-center text-xl font-semibold font-sans shadow-md backdrop-blur-md";
  element.textContent = String(Math.round(temp));
};

const temperatureBreakpoints = [
  -50, -32, -24, -18, -13, -8, -4, 0, 4, 8, 12, 16, 20, 24, 28, 32, 36, 40, 44,
  48,
];

const myTemperatureColors = [
  [44, 60, 78], // #2C3C4E
  [0, 122, 255], // #007AFF
  [175, 82, 222], // #AF52DE
  [50, 173, 230], // #32ADE6
  [255, 204, 1], // #FFCC01
  [255, 149, 0], // #FF9500
  [255, 56, 60], // #FF383C
];

const interpolateTemperatureColors = (
  breakpoints: number[],
  palette: number[][],
) => {
  const min = breakpoints[0];
  const max = breakpoints[breakpoints.length - 1];

  return breakpoints.map((value) => {
    const position = ((value - min) / (max - min)) * (palette.length - 1);

    const index = Math.min(Math.floor(position), palette.length - 2);

    const fraction = position - index;

    const color = palette[index].map((channel, i) =>
      Math.round(channel + (palette[index + 1][i] - channel) * fraction),
    );

    return [...color, 1];
  });
};

const temperatureColorScale = {
  type: "breakpoint",
  unit: "°C",
  breakpoints: temperatureBreakpoints,
  colors: interpolateTemperatureColors(
    temperatureBreakpoints,
    myTemperatureColors,
  ),
};

const Maps = ({
  location = {},
  temp = 0,
  windSpeed = 0,
  lowTemp = 0,
  highTemp = 0,
  weatherLayer = "precipitation",
  onWeatherLayerLoadingChange,
}: MapsProps) => {
  const dispatch = useDispatch<AppDispatch>();
  const cachedModelRun = useSelector(
    (state: RootState) => state.main.weatherMapModelRun,
  );
  const mapContainer = useRef<HTMLDivElement>(null);
  const mapRef = useRef<MapLibreMap | null>(null);
  const appliedStyleRef = useRef("/map-styles/default.json");
  const markerRef = useRef<maplibregl.Marker | null>(null);
  const weatherLayerRef = useRef<WeatherGpuLayer | null>(null);
  const weatherLayerDrawsRasterRef = useRef<boolean | null>(null);
  const appliedLayerRef = useRef<string | null>(null);
  const [weatherLayerLoading, setWeatherLayerLoading] = useState(true);

  useEffect(() => {
    onWeatherLayerLoadingChange?.(weatherLayerLoading);
  }, [weatherLayerLoading, onWeatherLayerLoadingChange]);

  const lat = location.lat ?? 0;
  const lng = location.lng ?? 0;

  useEffect(() => {
    if (!mapContainer.current || mapRef.current) return;

    const map = new maplibregl.Map({
      container: mapContainer.current,
      style: "/map-styles/default.json",
      center: [lng, lat],
      zoom: 4,
      minZoom: 4,
      maxZoom: 16,
      interactive: false,
      maxBounds: [
        [-180, -90],
        [180, 90],
      ],
    });

    mapRef.current = map;

    const applyInterFont = async () => {
      const fontFamily = getComputedStyle(document.documentElement)
        .getPropertyValue("--font-inter")
        .split(",")[0]
        .trim()
        .replace(/^['"]|['"]$/g, "");
      if (!fontFamily) return;

      await document.fonts.load(`400 16px "${fontFamily}"`);
      const layers = map.getStyle()?.layers ?? [];
      layers.forEach((layer) => {
        if (layer.type === "symbol" && layer.layout?.["text-field"]) {
          map.setLayoutProperty(layer.id, "text-font", [fontFamily]);
        }
      });
    };

    map.on("style.load", applyInterFont);

    map.on("load", () => {
      const markerElement = document.createElement("div");
      renderMarker(
        markerElement,
        weatherLayer,
        temp,
        windSpeed,
        lowTemp,
        highTemp,
      );

      markerRef.current = new maplibregl.Marker({
        element: markerElement,
        anchor: "bottom",
      })
        .setLngLat([lng, lat])
        .setOffset([0, -10])
        .addTo(map);
    });

    return () => {
      markerRef.current?.remove();
      markerRef.current = null;

      map.off("style.load", applyInterFont);
      map.remove();
      mapRef.current = null;
      weatherLayerRef.current = null;
      weatherLayerDrawsRasterRef.current = null;
      appliedLayerRef.current = null;
    };
  }, []);

  useEffect(() => {
    const map = mapRef.current;
    if (!map || !weatherLayer) return;

    const styleUrl =
      weatherLayer === "wind"
        ? "/map-styles/wind.json"
        : weatherLayer === "condition"
          ? "/map-styles/temp.json"
          : "/map-styles/default.json";

    if (appliedStyleRef.current !== styleUrl) {
      appliedStyleRef.current = styleUrl;

      map.setStyle(styleUrl);
    }

    let cancelled = false;
    const controller = new AbortController();
    setWeatherLayerLoading(true);
    const applyLayer = async () => {
      try {
        const [gpuModule, modelRun] = await Promise.all([
          loadWeatherGpuModule(),
          getModelRun(cachedModelRun),
        ]);
        if (cancelled) return;

        const variable = {
          wind: "wind_speed_10m",
          condition: "temperature_2m",
          precipitation: "precipitation",
        }[weatherLayer];
        const layerKey = `${weatherLayer}:${formatModelFilePath(modelRun)}`;
        if (appliedLayerRef.current === layerKey) {
          setWeatherLayerLoading(false);
          return;
        }

        let layer = weatherLayerRef.current;
        const drawRaster = weatherLayer !== "wind";
        if (layer && weatherLayerDrawsRasterRef.current !== drawRaster) {
          if (map.getLayer(layer.id)) map.removeLayer(layer.id);
          layer = null;
          weatherLayerRef.current = null;
        }
        if (!layer) {
          layer = new gpuModule.WeatherGpuLayer({
            id: "open-meteo-weather-layer",
            opacity: drawRaster ? 0.7 : 1,
            drawRaster,
          });
          map.addLayer(layer);

          const firstSymbol = map
            .getStyle()
            .layers?.find((l) => l.type === "symbol");
          if (firstSymbol) map.moveLayer(layer.id, firstSymbol.id);

          weatherLayerRef.current = layer;
          weatherLayerDrawsRasterRef.current = drawRaster;
        }

        layer.setOpacity(drawRaster ? 0.7 : 1);

        if (weatherLayer === "condition") {
          layer.setSettings({
            ...layer.settings,
            colorScales: {
              ...layer.settings.colorScales,
              temperature_2m: temperatureColorScale,
            },
          });
        }

        layer.setParticles(
          weatherLayer === "wind"
            ? {
                count: 3000,
                sizePx: 1.5,
                color: [0.85, 0.95, 1],
                opacity: 1,
                speedPxPerSec: 1,
                fadeOpacity: 0.99,
                maxAgeSec: 8,
              }
            : undefined,
        );

        const url = `om://https://openmeteo.s3.amazonaws.com/data_spatial/ecmwf_ifs/${formatModelFilePath(modelRun)}?variable=${variable}&interpolation=linear&dark=true&delta_time_hours=1`;
        await layer.setUrl(url, controller.signal);
        if (cancelled) return;

        appliedLayerRef.current = layerKey;
        if (
          !cachedModelRun ||
          cachedModelRun.fetchedAt !== modelRun.fetchedAt
        ) {
          dispatch(setWeatherMapModelRun(modelRun));
        }
      } catch (error) {
        if (!cancelled && !controller.signal.aborted) {
          console.error("Open-Meteo weather map layer failed to load:", error);
        }
      } finally {
        if (!cancelled) setWeatherLayerLoading(false);
      }
    };

    if (map.loaded()) {
      void applyLayer();
    } else {
      map.once("load", applyLayer);
    }

    return () => {
      cancelled = true;
      controller.abort();
      map.off("load", applyLayer);
    };
  }, [weatherLayer, cachedModelRun, dispatch]);

  useEffect(() => {
    const map = mapRef.current;

    if (!map) return;

    map.flyTo({
      center: [lng, lat],
      zoom: 5,
      duration: 1500,
      essential: true,
    });

    markerRef.current?.setLngLat([lng, lat]);
  }, [lat, lng]);

  useEffect(() => {
    if (!markerRef.current) return;
    renderMarker(
      markerRef.current.getElement(),
      weatherLayer,
      temp,
      windSpeed,
      lowTemp,
      highTemp,
    );
  }, [weatherLayer, temp, windSpeed, lowTemp, highTemp]);

  return (
    <div className="relative h-full w-full overflow-hidden rounded-xl">
      <div ref={mapContainer} className="h-full w-full" />
      {weatherLayerLoading && (
        <div className="absolute inset-0 z-10 flex items-center justify-center bg-background-secondary/80 backdrop-blur-xl">
          <Loader />
        </div>
      )}

      <div className="absolute w-fit bottom-2 right-2 z-10 flex gap-1 rounded-4xl bg-background-secondary/80 px-3 py-1 text-xs text-text-secondary backdrop-blur">
        Map from
        <a
          href="https://maplibre.org"
          target="_blank"
          rel="noreferrer"
          className="hover:text-text!"
        >
          MapLibre
        </a>
        <a
          href="https://openfreemap.org"
          target="_blank"
          rel="noreferrer"
          className="hover:text-text!"
        >
          OpenFreeMap
        </a>
        ©
        <a
          href="https://openmaptiles.org"
          target="_blank"
          rel="noreferrer"
          className="hover:text-text!"
        >
          OpenMapTiles
        </a>
      </div>
      <div className="absolute w-fit bottom-9 right-2 z-10 flex gap-1 rounded-4xl bg-background-secondary/80 px-3 py-1 text-xs text-text-secondary! backdrop-blur">
        Weather data ©{" "}
        <a
          href="https://tomorrow.io"
          target="_blank"
          rel="noreferrer"
          className="hover:text-text!"
        >
          Tomorrow.io
        </a>
        ©{" "}
        <a
          href="https://open-meteo.com"
          target="_blank"
          rel="noreferrer"
          className="hover:text-text!"
        >
          Open-Meteo
        </a>
      </div>
    </div>
  );
};

export default Maps;
