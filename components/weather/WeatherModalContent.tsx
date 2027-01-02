"use client";

import { Fragment, useEffect, useMemo, useState } from "react";
import {
  Listbox,
  ListboxButton,
  ListboxOption,
  ListboxOptions,
  Transition,
} from "@headlessui/react";
import moment from "moment-timezone";
import { useSelector } from "react-redux";
import type { RootState } from "@/redux/store";
import type { WeatherData, WeatherPoint } from "@/lib/util";
import data from "@/lib/data.json";
import Icon from "@/components/ui/icon";
import { Sunset } from "@/components/icons";
import WeatherDaySelector from "./WeatherDaySelector";
import { buildModalForecast, buildSelectedDayChart } from "./weatherModalData";
import LineChart from "../ui/line-chart";
import WeatherMapModalContent from "./WeatherMapModalContent";

interface WeatherModalContentProps {
  weather?: WeatherData | null;
  timezone?: string;
  selectedDate?: string | null;
  location?: { lat?: number; lng?: number };
  temp?: number;
  windSpeed?: number;
  lowTemp?: number;
  highTemp?: number;
}

interface MapType {
  id: number;
  name: string;
  subName?: string;
  icon: string;
}

interface WeatherDetails {
  header: string;
  title: string;
  desc: string;
  icon: string;
  insight: {
    title: string;
    subTitle: string;
  };
}

const average = (points: WeatherPoint[], key: string): number | undefined => {
  const values = points
    .map((point) => point.values[key])
    .filter((value): value is number => typeof value === "number");
  return values.length
    ? values.reduce((total, value) => total + value, 0) / values.length
    : undefined;
};

const maximum = (points: WeatherPoint[], key: string): number | undefined => {
  const values = points
    .map((point) => point.values[key])
    .filter((value): value is number => typeof value === "number");
  return values.length ? Math.max(...values) : undefined;
};

export default function WeatherModalContent({
  weather,
  timezone = "UTC",
  selectedDate,
  location,
  temp,
  windSpeed,
  lowTemp,
  highTemp,
}: WeatherModalContentProps) {
  const initialModalValue = useSelector(
    (state: RootState) => state.main.modalValue,
  );
  const mapTypes: MapType[] = useMemo(
    () => [
      { id: 0, name: data.temp, subName: data.feels_like, icon: "thermostat" },
      { id: 1, name: data.uv_index, icon: "sunny" },
      { id: 2, name: data.wind, icon: "air" },
      { id: 3, name: data.precipitation, icon: "water_drop" },
      { id: 4, name: data.humidity, icon: "cool_to_dry" },
      { id: 5, name: data.visibility, icon: "visibility" },
      { id: 6, name: data.sunset, icon: "wb_twilight" },
      { id: 7, name: data.pressure, icon: "speed" },
      { id: 8, name: data.averages, icon: "insert_chart" },
    ],
    [],
  );
  const [mapTypeLayer, setMapTypeLayer] = useState<MapType>(
    mapTypes[initialModalValue] ?? mapTypes[0],
  );
  const [selectedDayIndex, setSelectedDayIndex] = useState(0);

  const forecastDays = useMemo(
    () => buildModalForecast(weather, timezone),
    [weather, timezone],
  );
  const selectedDay = forecastDays[selectedDayIndex] ?? forecastDays[0];
  const hourly = weather?.timelines?.hourly ?? [];
  const selectedHours = selectedDay
    ? hourly.filter((point) =>
        moment(point.time)
          .tz(timezone)
          .isSame(moment(selectedDay.time).tz(timezone), "day"),
      )
    : [];
  const chart = useMemo(
    () =>
      selectedDay
        ? buildSelectedDayChart(selectedDay, hourly, mapTypeLayer.id, timezone)
        : { data: [], synthesized: false, suffix: "" },
    [selectedDay, hourly, mapTypeLayer.id, timezone],
  );

  useEffect(() => {
    setMapTypeLayer(mapTypes[initialModalValue] ?? mapTypes[0]);
  }, [initialModalValue, mapTypes]);

  useEffect(() => {
    if (!selectedDate) {
      const todayIndex = forecastDays.findIndex((day) =>
        moment(day.time).tz(timezone).isSame(moment().tz(timezone), "day"),
      );
      setSelectedDayIndex(todayIndex >= 0 ? todayIndex : 0);
      return;
    }

    const index = forecastDays.findIndex((day) =>
      moment(day.time)
        .tz(timezone)
        .isSame(moment(selectedDate).tz(timezone), "day"),
    );
    setSelectedDayIndex(index >= 0 ? index : 0);
  }, [selectedDate, forecastDays, timezone]);

  if (initialModalValue === 9) {
    return (
      <WeatherMapModalContent
        location={location}
        temp={temp}
        windSpeed={windSpeed}
        lowTemp={lowTemp}
        highTemp={highTemp}
      />
    );
  }

  if (!selectedDay) {
    return (
      <p className="p-6 pt-20 text-center text-white/60">
        No forecast data available.
      </p>
    );
  }

  const values = selectedDay.values;
  const dayAverage = (key: string, fallbackKey?: string) =>
    (typeof values[key] === "number" ? (values[key] as number) : undefined) ??
    (fallbackKey ? average(selectedHours, fallbackKey) : undefined);
  const timeLabel = (time?: string | number) =>
    time && moment(time).isValid()
      ? moment(time).tz(timezone).format("LT")
      : "--";

  const details: WeatherDetails = (() => {
    switch (mapTypeLayer.id) {
      case 0:
        return {
          header: "Conditions",
          title: data.feels_like_temp,
          desc: data.feels_like_desc,
          icon: "thermostat",
          insight: {
            title: `${Math.round(dayAverage("temperatureAvg", "temperature") ?? (values.temperatureMin + values.temperatureMax) / 2)}°`,
            subTitle: `H:${Math.round(values.temperatureMax)}° L:${Math.round(values.temperatureMin)}°`,
          },
        };
      case 1:
        return {
          header: data.uv_index,
          title: data.uv_index,
          desc: data.uv_index_desc,
          icon: "sunny",
          insight: {
            title: String(
              values.uvIndexMax ?? maximum(selectedHours, "uvIndex") ?? "--",
            ),
            subTitle: "World Health Organization UVI",
          },
        };
      case 2:
        return {
          header: data.wind,
          title: data.wind_speed_gusts,
          desc: data.wind_desc,
          icon: "air",
          insight: {
            title: `${Math.round(dayAverage("windSpeedAvg", "windSpeed") ?? 0)} m/s`,
            subTitle: `Gusts: ${Math.round((typeof values.windGustMax === "number" ? values.windGustMax : undefined) ?? maximum(selectedHours, "windGust") ?? 0)} m/s`,
          },
        };
      case 3:
        return {
          header: data.precipitation,
          title: data.precipitation_intensity,
          desc: data.precipitation_desc,
          icon: "water_drop",
          insight: {
            title: `${Math.round(dayAverage("precipitationProbabilityAvg", "precipitationProbability") ?? 0)}%`,
            subTitle: "Daily precipitation probability",
          },
        };
      case 4:
        return {
          header: data.humidity,
          title: data.relative_humidity,
          desc: data.humidity_desc,
          icon: "cool_to_dry",
          insight: {
            title: `${Math.round(dayAverage("humidityAvg", "humidity") ?? 0)}%`,
            subTitle: `Dew point: ${Math.round(dayAverage("dewPointAvg", "dewPoint") ?? 0)}°`,
          },
        };
      case 5:
        return {
          header: data.visibility,
          title: data.visibility,
          desc: data.visibility_desc,
          icon: "visibility",
          insight: {
            title: `${Math.round(dayAverage("visibilityAvg", "visibility") ?? 0)} km`,
            subTitle:
              (dayAverage("visibilityAvg", "visibility") ?? 0) > 20
                ? "Perfectly clear view"
                : "Clear view",
          },
        };
      case 6:
        return {
          header: data.sunset,
          title: data.sunset,
          desc: data.sunset_desc,
          icon: "wb_twilight",
          insight: {
            title: timeLabel(values.sunsetTime),
            subTitle: `Sunrise: ${timeLabel(values.sunriseTime)}`,
          },
        };
      case 7:
        return {
          header: data.pressure,
          title: data.pressure,
          desc: data.pressure_desc,
          icon: "speed",
          insight: {
            title: `${Math.round(dayAverage("pressureSurfaceLevelAvg", "pressureSurfaceLevel") ?? 0)} hPa`,
            subTitle: "Daily average",
          },
        };
      case 8:
        return {
          header: data.averages,
          title: data.averages,
          desc: data.avg_temp_desc,
          icon: "insert_chart",
          insight: {
            title: `${Math.round(dayAverage("temperatureAvg", "temperature") ?? 0)}°`,
            subTitle: `H:${Math.round(values.temperatureMax)}° L:${Math.round(values.temperatureMin)}°`,
          },
        };
      default:
        return {
          header: mapTypeLayer.name,
          title: mapTypeLayer.name,
          desc: "",
          icon: mapTypeLayer.icon,
          insight: { title: "--", subTitle: "" },
        };
    }
  })();

  const sunsetFormat = (value: number) => {
    const hour = Math.floor(value);
    const minute = Math.round((value - hour) * 60);
    return moment().hour(hour).minute(minute).format("LT");
  };

  return (
    <div className="h-full w-full overflow-y-auto hide-scrollbar pb-4">
      <div className="sticky top-0 z-20 flex h-16 w-full items-center justify-center bg-background-secondary/50 backdrop-blur-xl px-12 py-3 mb-4">
        <div className="flex items-center gap-2 text-xl font-medium">
          {mapTypeLayer.id === 6 ? (
            <Sunset size={20} color="white" />
          ) : (
            <Icon name={details.icon} size={20} fill />
          )}
          {details.header}
        </div>
      </div>

      <WeatherDaySelector
        days={forecastDays}
        selectedIndex={selectedDayIndex}
        timezone={timezone}
        onSelect={setSelectedDayIndex}
      />

      <div className="mx-4 pb-4 text-center border-b border-border font-normal">
        <span>
          {moment(selectedDay.time).tz(timezone).format("dddd, MMMM D, YYYY")}
        </span>
      </div>

      <div className="flex w-full items-center justify-between px-4 py-2.5">
        <div className="flex flex-col">
          <span className="text-3xl">{details.insight.title}</span>
          <span className="text-white/40">{details.insight.subTitle}</span>
        </div>

        <Listbox value={mapTypeLayer} onChange={setMapTypeLayer} by="id">
          {({ open }) => (
            <div className="relative mt-1.5">
              <ListboxButton className="flex w-fit cursor-pointer items-center rounded-full bg-background-tertiary px-2 py-1.5 focus:outline-none">
                {mapTypeLayer.id === 6 ? (
                  <Sunset size={20} color="white" />
                ) : (
                  <Icon name={details.icon} size={20} fill />
                )}
                <Icon name="keyboard_arrow_down" size={20} />
              </ListboxButton>

              <Transition
                show={open}
                as={Fragment}
                enter="transition ease-out duration-200"
                enterFrom="opacity-0 scale-50"
                enterTo="opacity-100 scale-100"
                leave="transition ease-in duration-200"
                leaveFrom="opacity-100 scale-100"
                leaveTo="opacity-0 scale-50"
              >
                <ListboxOptions className="absolute -right-2 z-30 mt-2 overflow-auto rounded-3xl liquid-glass py-2 backdrop-blur-md! focus:outline-none">
                  {mapTypes.map((item) => (
                    <ListboxOption
                      key={item.id}
                      value={item}
                      className="relative flex cursor-pointer select-none gap-2.5 py-2.5 pl-12 pr-8 font-normal"
                    >
                      {({ selected }) => (
                        <>
                          {selected && (
                            <span className="absolute inset-y-0 left-5 flex items-center">
                              <Icon name="check" size={18} />
                            </span>
                          )}
                          <span className="flex items-center">
                            {item.id === 6 ? (
                              <Sunset size={20} color="white" />
                            ) : (
                              <Icon name={item.icon} size={20} />
                            )}
                          </span>
                          {item.subName ? (
                            <div className="flex flex-col">
                              <span className="block truncate">Conditions</span>
                              <div className="flex items-center gap-2 truncate text-sm text-text-tertiary">
                                {item.name}
                                <Icon
                                  name="fiber_manual_record"
                                  size={5}
                                  fill
                                  color="text-text-tertiary"
                                />
                                {item.subName}
                              </div>
                            </div>
                          ) : (
                            <span className="block truncate">{item.name}</span>
                          )}
                        </>
                      )}
                    </ListboxOption>
                  ))}
                </ListboxOptions>
              </Transition>
            </div>
          )}
        </Listbox>
      </div>

      <LineChart
        data={chart.data}
        valueSuffix={chart.suffix}
        formatValue={mapTypeLayer.id === 6 ? sunsetFormat : undefined}
        yDomain={mapTypeLayer.id === 6 ? [0, 24] : undefined}
        yTicks={
          mapTypeLayer.id === 6
            ? [
                { value: 0, label: "12 AM" },
                { value: 6, label: "6 AM" },
                { value: 12, label: "12 PM" },
                { value: 18, label: "6 PM" },
              ]
            : undefined
        }
        reverseYAxis={mapTypeLayer.id === 6}
      />

      <div className="flex w-full flex-col gap-2 px-4 pt-4">
        <span className="px-4.5 text-lg font-medium">
          {data.about} {details.title}
        </span>
        <p className="rounded-3xl bg-background-tertiary px-4 py-3 font-normal">
          {details.desc}
        </p>
      </div>
    </div>
  );
}
