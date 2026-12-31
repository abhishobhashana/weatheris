"use client";

import { Fragment, useCallback, useState } from "react";
import {
  Listbox,
  ListboxButton,
  ListboxOption,
  ListboxOptions,
  Transition,
} from "@headlessui/react";
import Icon from "@/components/ui/icon";
import { Map } from "@/components/map";

type WeatherLayer = "wind" | "condition" | "precipitation";

interface WeatherMapModalContentProps {
  location?: { lat?: number; lng?: number };
  temp?: number;
  windSpeed?: number;
  lowTemp?: number;
  highTemp?: number;
}

const layers: {
  id: WeatherLayer;
  name: string;
  icon: string;
  labels: string[];
  gradient: string;
}[] = [
  {
    id: "precipitation",
    name: "Precipitation",
    icon: "water_drop",
    labels: ["Extreme", "Heavy", "Moderate", "Light"],
    gradient:
      "linear-gradient(to top, var(--color-accent), var(--color-purple), var(--color-orange), var(--color-red), var(--color-yellow), var(--color-white))",
  },
  {
    id: "condition",
    name: "Temperature",
    icon: "thermostat",
    labels: ["55", "30", "10", "0", "-20", "-40"],
    gradient:
      "linear-gradient(to top, #2c3c4e, var(--color-accent), var(--color-purple), var(--color-cyan), var(--color-yellow), var(--color-orange), var(--color-red))",
  },
  {
    id: "wind",
    name: "Wind",
    icon: "air",
    labels: ["35", "25", "15", "0"],
    gradient: "linear-gradient(to top, var(--color-accent), var(--color-cyan))",
  },
];

export default function WeatherMapModalContent({
  location,
  temp,
  windSpeed,
  lowTemp,
  highTemp,
}: WeatherMapModalContentProps) {
  const [selectedLayer, setSelectedLayer] = useState(layers[0]);
  const [layerLoading, setLayerLoading] = useState(true);
  const handleLayerLoadingChange = useCallback((loading: boolean) => {
    setLayerLoading(loading);
  }, []);

  return (
    <div className="relative h-full w-full overflow-hidden">
      <div className="absolute right-4 top-4 z-20 max-w-64">
        <Listbox
          value={selectedLayer}
          onChange={setSelectedLayer}
          by="id"
          disabled={layerLoading}
        >
          <div className="relative">
            <ListboxButton className="flex w-fit cursor-pointer items-center rounded-full bg-background-tertiary px-2 py-1.5 focus:outline-none disabled:cursor-wait disabled:opacity-50">
              <Icon name={selectedLayer.icon} size={18} color="text-text" />
              <Icon name="keyboard_arrow_down" size={20} color="text-white" />
            </ListboxButton>

            <Transition
              as={Fragment}
              enter="transition ease-out duration-200"
              enterFrom="opacity-0 scale-50"
              enterTo="opacity-100 scale-100"
              leave="transition ease-in duration-200"
              leaveFrom="opacity-100 scale-100"
              leaveTo="opacity-0 scale-50"
            >
              <ListboxOptions className="absolute right-0 z-30 mt-2 overflow-auto rounded-3xl liquid-glass py-2 bg-background-secondary/80! backdrop-blur-md! focus:outline-none">
                {layers.map((layer) => (
                  <ListboxOption
                    key={layer.id}
                    value={layer}
                    className="relative flex cursor-pointer select-none gap-2.5 py-2.5 pl-12 pr-16"
                  >
                    {({ selected }) => (
                      <>
                        {selected && (
                          <span className="absolute inset-y-0 left-5 flex items-center">
                            <Icon name="check" size={18} />
                          </span>
                        )}
                        <span className="flex items-center">
                          <Icon name={layer.icon} size={20} />
                        </span>

                        <span className="block truncate">{layer.name}</span>
                      </>
                    )}
                  </ListboxOption>
                ))}
              </ListboxOptions>
            </Transition>
          </div>
        </Listbox>
      </div>

      <div className="min-w-20 absolute left-3 top-18 z-20 rounded-2xl liquid-glass shadow-lg backdrop-blur-xl text-text bg-background-secondary/80!">
        <div className="flex items-center justify-between gap-2 p-3 text-sm border-b border-border">
          <span className="text-text">{selectedLayer.name}</span>
        </div>

        <div className="p-3 pb-4 flex items-stretch gap-2">
          <div
            className="h-36 w-1.5 rounded-full"
            style={{
              background: selectedLayer.gradient.replace("to right", "to top"),
            }}
            role="img"
            aria-label={`${selectedLayer.name} color scale`}
          />

          <div className="flex h-36 flex-col justify-between text-sm text-text-secondary">
            {selectedLayer.labels.map((label) => (
              <span key={label}>{label}</span>
            ))}
          </div>
        </div>
      </div>

      <Map
        location={location}
        temp={temp}
        windSpeed={windSpeed}
        lowTemp={lowTemp}
        highTemp={highTemp}
        weatherLayer={selectedLayer.id}
        onWeatherLayerLoadingChange={handleLayerLoadingChange}
      />
    </div>
  );
}
