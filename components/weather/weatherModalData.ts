import moment from "moment-timezone";
import type { LineChartDataItem } from "@/components/ui/line-chart";
import type { WeatherData, WeatherPoint } from "@/lib/util";
import {
  extendDailyForecast,
  toDailyForecastDay,
  type DailyForecastDay,
} from "./dailyForecast";

type DailyNumericValues = DailyForecastDay["values"];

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

export function buildModalForecast(
  weather: WeatherData | null | undefined,
  timezone: string,
): DailyForecastDay[] {
  const hourly = weather?.timelines?.hourly ?? [];
  const sourceDays = (weather?.timelines?.daily ?? [])
    .map((point) => {
      const day = toDailyForecastDay(point);
      if (!day) return null;

      const dateKey = moment(point.time).tz(timezone).format("YYYY-MM-DD");
      const dayHours = hourly.filter(
        (hour) =>
          moment(hour.time).tz(timezone).format("YYYY-MM-DD") === dateKey,
      );
      const summaries: Record<string, number | undefined> = {
        temperatureAvg: average(dayHours, "temperature"),
        uvIndexMax: maximum(dayHours, "uvIndex"),
        windSpeedAvg: average(dayHours, "windSpeed"),
        windGustMax: maximum(dayHours, "windGust"),
        precipitationProbabilityAvg: average(
          dayHours,
          "precipitationProbability",
        ),
        humidityAvg: average(dayHours, "humidity"),
        dewPointAvg: average(dayHours, "dewPoint"),
        visibilityAvg: average(dayHours, "visibility"),
        pressureSurfaceLevelAvg: average(dayHours, "pressureSurfaceLevel"),
      };
      const values: DailyNumericValues = { ...day.values };

      for (const [key, value] of Object.entries(summaries)) {
        if (typeof values[key] !== "number" && value !== undefined) {
          values[key] = value;
        }
      }

      return { ...day, values };
    })
    .filter((day): day is DailyForecastDay => day !== null);

  const daysToEstimate = Math.max(0, 10 - Math.min(6, sourceDays.length));
  return extendDailyForecast(sourceDays, daysToEstimate);
}

interface ChartMetric {
  hourlyKey?: string;
  dailyKey?: string;
  suffix: string;
}

const chartMetrics: Record<number, ChartMetric> = {
  0: { hourlyKey: "temperature", dailyKey: "temperatureAvg", suffix: "°" },
  1: { hourlyKey: "uvIndex", dailyKey: "uvIndexMax", suffix: "" },
  2: { hourlyKey: "windSpeed", dailyKey: "windSpeedAvg", suffix: " m/s" },
  3: {
    hourlyKey: "precipitationProbability",
    dailyKey: "precipitationProbabilityAvg",
    suffix: "%",
  },
  4: { hourlyKey: "humidity", dailyKey: "humidityAvg", suffix: "%" },
  5: { hourlyKey: "visibility", dailyKey: "visibilityAvg", suffix: " km" },
  7: {
    hourlyKey: "pressureSurfaceLevel",
    dailyKey: "pressureSurfaceLevelAvg",
    suffix: " hPa",
  },
  8: { hourlyKey: "temperature", dailyKey: "temperatureAvg", suffix: "°" },
};

function estimateHourlyTemperature(hour: number, low: number, high: number) {
  const range = high - low;
  if (hour >= 4 && hour <= 15) {
    return low + range * Math.sin(((hour - 4) / 11) * (Math.PI / 2));
  }

  const adjustedHour = hour < 4 ? hour + 24 : hour;
  return high - range * Math.sin(((adjustedHour - 15) / 13) * (Math.PI / 2));
}

export function buildSelectedDayChart(
  day: DailyForecastDay,
  hourly: WeatherPoint[],
  metricId: number,
  timezone: string,
): { data: LineChartDataItem[]; synthesized: boolean; suffix: string } {
  const date = moment(day.time).tz(timezone);

  if (metricId === 6) {
    const sunset = day.values.sunsetTime;
    if (typeof sunset !== "string") {
      return { data: [], synthesized: Boolean(day.estimated), suffix: "" };
    }
    const sunsetMoment = moment(sunset).tz(timezone);
    return {
      data: [
        {
          label: "Sunset",
          value: sunsetMoment.hour() + sunsetMoment.minute() / 60,
          displayValue: sunsetMoment.format("LT"),
        },
      ],
      synthesized: Boolean(day.estimated),
      suffix: "",
    };
  }

  const metric = chartMetrics[metricId];
  if (!metric?.hourlyKey || !metric.dailyKey) {
    return { data: [], synthesized: Boolean(day.estimated), suffix: "" };
  }

  const dayHours = hourly.filter((point) =>
    moment(point.time).tz(timezone).isSame(date, "day"),
  );
  const actualData = dayHours.flatMap((point) => {
    const value = point.values[metric.hourlyKey!];
    return typeof value === "number"
      ? [{ label: moment(point.time).tz(timezone).format("h A"), value }]
      : [];
  });

  if (actualData.length) {
    return {
      data: actualData,
      synthesized: Boolean(day.estimated),
      suffix: metric.suffix,
    };
  }

  const dailyValue = day.values[metric.dailyKey];
  if (typeof dailyValue !== "number") {
    return {
      data: [],
      synthesized: Boolean(day.estimated),
      suffix: metric.suffix,
    };
  }

  const data = Array.from({ length: 24 }, (_, hour) => {
    let value = dailyValue;
    if (
      (metricId === 0 || metricId === 8) &&
      typeof day.values.temperatureMin === "number" &&
      typeof day.values.temperatureMax === "number"
    ) {
      value = estimateHourlyTemperature(
        hour,
        day.values.temperatureMin,
        day.values.temperatureMax,
      );
    } else if (metricId === 1) {
      value *= Math.max(0, Math.sin((Math.PI * (hour - 6)) / 12));
    }

    return {
      label: moment(date).startOf("day").add(hour, "hour").format("h A"),
      value: Math.round(value * 10) / 10,
    };
  });

  return { data, synthesized: true, suffix: metric.suffix };
}
