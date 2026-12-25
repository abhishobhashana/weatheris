"use client";

import moment from "moment-timezone";
import {
  getWeatherIconByCode,
  type WeatherData,
  type WeatherPoint,
} from "@/lib/util";

interface DailyForecastDay {
  time: string;
  values: {
    temperatureMin: number;
    temperatureMax: number;
    weatherCodeMax?: number;
    windSpeedAvg?: number;
    [key: string]: number | string | undefined;
  };
  estimated?: boolean;
}

interface DailyForecastProps {
  dailyData?: WeatherData;
  onClick?: () => void;
}

interface TemperatureSection {
  range: [number, number];
  color: string;
}

const estimateTrend = (values: number[]): number => {
  if (values.length < 2) return 0;

  const meanX = (values.length - 1) / 2;
  const meanY = values.reduce((sum, value) => sum + value, 0) / values.length;
  const numerator = values.reduce(
    (sum, value, index) => sum + (index - meanX) * (value - meanY),
    0,
  );
  const denominator = values.reduce(
    (sum, _value, index) => sum + (index - meanX) ** 2,
    0,
  );

  return Math.max(-2, Math.min(2, numerator / denominator));
};

export function extendDailyForecast(
  forecast: DailyForecastDay[],
  extraDays = 4,
): DailyForecastDay[] {
  if (forecast.length === 0) return [];

  const sourceDays = forecast.slice(0, 6);
  const lastDay = sourceDays[sourceDays.length - 1];
  const minTrend = estimateTrend(
    sourceDays.map((day) => day.values.temperatureMin),
  );
  const maxTrend = estimateTrend(
    sourceDays.map((day) => day.values.temperatureMax),
  );
  const minAnchor = lastDay.values.temperatureMin;
  const maxAnchor = lastDay.values.temperatureMax;

  const estimates = Array.from({ length: extraDays }, (_, index) => {
    const daysAhead = index + 1;
    const minTemp = Math.round(minAnchor + minTrend * daysAhead);
    const maxTemp = Math.max(
      minTemp,
      Math.round(maxAnchor + maxTrend * daysAhead),
    );

    return {
      time: moment(lastDay.time).add(daysAhead, "day").toISOString(),
      estimated: true,
      values: {
        ...lastDay.values,
        temperatureMin: minTemp,
        temperatureMax: maxTemp,
      },
    };
  });

  return [...sourceDays, ...estimates];
}

const toDailyForecastDay = (point: WeatherPoint): DailyForecastDay | null => {
  const values = point.values;
  if (
    typeof values.temperatureMin !== "number" ||
    typeof values.temperatureMax !== "number"
  )
    return null;
  return {
    time: point.time,
    values: {
      ...values,
      temperatureMin: values.temperatureMin,
      temperatureMax: values.temperatureMax,
    },
  };
};

export default function DailyForecast({ dailyData }: DailyForecastProps) {
  const dailyForecast = extendDailyForecast(
    (dailyData?.timelines?.daily ?? [])
      .map(toDailyForecastDay)
      .filter((day): day is DailyForecastDay => day !== null),
  );

  const allTemps = dailyForecast
    .flatMap((day) => [day.values?.temperatureMin, day.values?.temperatureMax])
    .filter((temp): temp is number => typeof temp === "number");

  const globalMinTemp = allTemps.length ? Math.min(...allTemps) : 0;
  const globalMaxTemp = allTemps.length ? Math.max(...allTemps) : 0;

  const sections: TemperatureSection[] = [
    { range: [1, 10], color: "#0a84ff" },
    { range: [11, 20], color: "#8f3f97" },
    { range: [21, 30], color: "#7ecf32" },
    { range: [31, 40], color: "#c8b400" },
    { range: [41, 50], color: "#e08b00" },
    { range: [51, 60], color: "#d4570d" },
  ];

  const findColor = (temp: number): string => {
    for (const { range, color } of sections) {
      if (temp >= range[0] && temp <= range[1]) {
        return color;
      }
    }

    return temp < sections[0].range[0]
      ? sections[0].color
      : sections[sections.length - 1].color;
  };

  const getGradientFromLowHigh = (
    lowTemp: number,
    highTemp: number,
  ): string => {
    const lowColor = findColor(lowTemp);
    const highColor = findColor(highTemp);

    return `linear-gradient(to right, ${lowColor} 0%, ${highColor} 100%)`;
  };

  return (
    <>
      {dailyForecast.map((day) => {
        const date = moment(day.time);
        const isToday = date.isSame(moment(), "day");
        const label = isToday ? "Today" : date.format("ddd");

        const lowTemp = Math.round(day.values.temperatureMin);
        const highTemp = Math.round(day.values.temperatureMax);

        const globalRange = globalMaxTemp - globalMinTemp;

        const leftPercent =
          globalRange === 0
            ? 0
            : ((lowTemp - globalMinTemp) / globalRange) * 100;

        const widthPercent =
          globalRange === 0 ? 100 : ((highTemp - lowTemp) / globalRange) * 100;

        const gradientBackground = getGradientFromLowHigh(lowTemp, highTemp);

        const icon = getWeatherIconByCode(
          day.values.weatherCodeMax,
          Math.round(day.values.windSpeedAvg ?? 0),
        );

        return (
          <div
            key={day.time}
            className={`w-full h-full md:min-w-xs min-w-full min-h-12 flex justify-between items-center gap-5 border-t border-white/20`}
          >
            <span className="w-12">{label}</span>

            <span className="w-8 mx-2">{icon}</span>

            <span className="w-fit text-right text-white/40">{lowTemp}°</span>

            <div className="relative grow h-1.5 mx-2 rounded overflow-hidden bg-black/20">
              <div
                style={{
                  width: `${widthPercent}%`,
                  left: `${leftPercent}%`,
                  position: "absolute",
                  height: "100%",
                  borderRadius: "9999px",
                  background: gradientBackground,
                }}
              />
            </div>

            <span className="w-fit text-right">{highTemp}°</span>
          </div>
        );
      })}
    </>
  );
}
