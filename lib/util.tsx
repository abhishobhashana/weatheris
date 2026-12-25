import React, { useEffect, useState } from "react";
import moment from "moment-timezone";
import {
  setAddBtn,
  setLocation,
  setSearchPanelOpen,
  setTimezone,
} from "@/redux/features/mainSlice";
import { useSelector } from "react-redux";
import { fetchWeather } from "@/redux/features/weatherSlice";
import { AppDispatch } from "@/redux/store";
import Icon from "@/components/ui/icon";
import { PartlyCloudyDay, Rainy } from "@/components/icons";

/* ================= TYPES ================= */
export type WeatherCode = number;

export interface WeatherValues {
  temperature?: number;
  temperatureMin?: number;
  temperatureMax?: number;
  temperatureAvg?: number;
  temperatureApparent?: number;
  weatherCode?: number;
  weatherCodeMax?: number;
  windSpeed?: number;
  windGust?: number;
  windDirection?: number;
  humidity?: number;
  dewPoint?: number;
  visibility?: number;
  pressureSurfaceLevel?: number;
  precipitationProbability?: number;
  precipitationProbabilityAvg?: number;
  uvIndex?: number;
  windSpeedAvg?: number;
  sunriseTime?: string;
  sunsetTime?: string;
}

export interface WeatherPoint {
  time: string;
  values: WeatherValues & Record<string, number | string | undefined>;
}

export interface WeatherData {
  timelines?: {
    hourly?: WeatherPoint[];
    daily?: WeatherPoint[];
    minutely?: WeatherPoint[];
  };
}

export interface ParsedWeatherData {
  condition: string;
  subtitle: string;
  temperature: number;
  temperatureMin: number;
  temperatureMax: number;
  temperatureAvg: number;
  temperatureApparent: number;
  windSpeed: number;
  windGust: number;
  windDirection: number;
  humidity: number;
  dewPoint: number;
  visibility: number;
  pressureSurfaceLevel: number;
  precipitationProbability: number;
  precipitationProbabilityAvg: number;
  uvIndex: number;
  sunriseTime?: string;
  sunsetTime?: string;
  uvLabel: string;
  uvMessage: string;
  feelsLike: string;
}

interface Place {
  name?: string;
  lat?: string | number;
  lon?: string | number;
  display_name?: string;
  address?: {
    country?: string;
    country_code?: string;
  };
}

interface SelectedLocation {
  name?: string;
  country?: string;
  country_code?: string;
  address?: string;
  lat?: string | number;
  lng?: string | number;
}

/* ================= MODE CHECKER ================= */
export const useModeChecker = () => {
  const [isDarkMode, setIsDarkMode] = useState(false);

  useEffect(() => {
    const darkModeMediaQuery = window.matchMedia(
      "(prefers-color-scheme: dark)",
    );

    const handleDarkModeChange = (event: any) => {
      setIsDarkMode(event.matches);
    };

    darkModeMediaQuery.addEventListener("change", handleDarkModeChange);
    setIsDarkMode(darkModeMediaQuery.matches);

    return () => {
      darkModeMediaQuery.removeEventListener("change", handleDarkModeChange);
    };
  }, []);

  return isDarkMode;
};

/* ================= THEME ================= */
export const getWeatherTheme = (condition: string) => {
  const c = condition?.toLowerCase();
  const text = "text-white";

  if (!c || c.includes("clear")) {
    return {
      bg: "bg-indigo",
      text,
    };
  }

  if (c.includes("cloudy") || c.includes("flurries")) {
    return {
      bg: "bg-blue",
      text,
    };
  }

  if (c.includes("rain") || c.includes("drizzle")) {
    return {
      bg: "bg-gray3",
      text,
    };
  }

  if (c.includes("thunder")) {
    return {
      bg: "bg-gray3",
      text,
    };
  }

  if (c.includes("snow")) {
    return {
      bg: "bg-white",
      text,
    };
  }

  if (c.includes("fog") || c.includes("mist") || c.includes("light fog")) {
    return {
      bg: "bg-gray3",
      text,
    };
  }

  return {
    bg: "bg-background-secondary",
    text,
  };
};

/* ================= TIMEZONE ================= */
export function getTimezonesByCountry(countryCode?: string): string[] {
  if (!countryCode) return [];

  const zones = moment.tz.zonesForCountry(countryCode.toUpperCase(), true);
  return zones?.map((z) => z.name) || [];
}

/* ================= TIME ================= */
export const formatTime = (time: string | Date, tz: string = "UTC") => {
  const hourMoment = moment.tz(time, tz);
  const hours = hourMoment.hour();

  const suffix = hours >= 12 ? "PM" : "AM";
  let display = hours % 12;
  if (display === 0) display = 12;

  return `${display}${suffix}`;
};

export const isNightTime = (
  hourTime: moment.Moment,
  sunrise: moment.Moment,
  sunset: moment.Moment,
) => {
  return hourTime.isBefore(sunrise) || hourTime.isAfter(sunset);
};

/* ================= WEATHER DESCRIPTION ================= */
export const getWeatherDescription = (
  code?: number,
  wind: number = 0,
): string => {
  if (Math.round(wind) >= 7) return "Windy";

  const weatherCodes: Record<string, string> = {
    0: "Unknown",
    1000: "Clear",
    1001: "Cloudy",
    1100: "Mostly Clear",
    1101: "Partly Cloudy",
    1102: "Mostly Cloudy",
    2000: "Fog",
    2100: "Light Fog",
    3000: "Light Wind",
    3001: "Wind",
    3002: "Strong Wind",
    4000: "Drizzle",
    4001: "Rain",
    4200: "Light Rain",
    4201: "Heavy Rain",
    5000: "Snow",
    5001: "Flurries",
    5100: "Light Snow",
    5101: "Heavy Snow",
    6000: "Freezing Drizzle",
    6001: "Freezing Rain",
    6200: "Light Freezing Rain",
    6201: "Heavy Freezing Rain",
    7000: "Ice Pellets",
    7101: "Heavy Ice Pellets",
    7102: "Light Ice Pellets",
    8000: "Thunderstorm",
  };

  return weatherCodes[code?.toString() || ""] || "Unknown";
};

/* ================= ICON ================= */
export const getWeatherIconByCode = (
  code?: number,
  wind: number = 0,
  isNight: boolean = false,
): React.ReactNode => {
  if (wind >= 7) {
    return <Icon name="air" fill />;
  }

  switch (code) {
    case 1000:
      return isNight ? (
        <Icon name="dark_mode" fill />
      ) : (
        <Icon name="sunny" fill color="text-yellow" />
      );

    case 1001:
    case 1102:
      return <Icon name="cloud" fill />;

    case 1100:
    case 1101:
      return isNight ? (
        <Icon name="partly_cloudy_night" fill />
      ) : (
        <PartlyCloudyDay />
      );

    case 2000:
    case 2100:
      return <Icon name="foggy" fill />;

    case 4000:
    case 4200:
      return <Icon name="rainy_light" fill color="text-cyan" />;

    case 4001:
      return <Rainy />;

    case 4201:
      return <Icon name="rainy_heavy" fill color="text-cyan" />;

    case 5000:
    case 5001:
    case 5100:
      return <Icon name="weather_snowy" fill />;

    case 5101:
      return <Icon name="snowflake" fill />;

    case 8000:
      return <Icon name="thunderstorm" fill />;

    default:
      return <Icon name="cloud" fill />;
  }
};

/* ================= CATEGORY ================= */
export const getWeatherCategory = (
  code: number,
  wind: number = 0,
  time: string,
  sunriseTime: string,
  sunsetTime: string,
): string => {
  const timezone = useSelector((state: any) => state?.main?.timezone || "UTC");
  const hourTime = moment(time).tz(timezone);
  const sunrise = moment(sunriseTime).tz(timezone);
  const sunset = moment(sunsetTime).tz(timezone);

  const isNight = isNightTime(hourTime, sunrise, sunset);

  if (wind >= 7) return "Cloudy";
  if (code === 1000) return isNight ? "Night" : "Sunny";
  if (code === 1001) return isNight ? "NightCloudy" : "Cloudy";

  if ([4000, 4200, 4201].includes(code)) return "HeavyRain";

  if (isNight && [1100, 1101].includes(code)) return "Evening";

  return "Cloudy";
};

/* ================= UV ================= */
const uvLevels = [
  { level: 0, label: "Low", message: "Low for the rest of the day." },
  { level: 3, label: "Moderate", message: "Moderate risk." },
  { level: 6, label: "High", message: "High risk." },
  { level: 8, label: "Very High", message: "Very high risk." },
  { level: 11, label: "Extreme", message: "Extreme risk." },
];

export const getUVDescription = (index: number) => {
  return uvLevels.reduce(
    (acc, curr) => (index >= curr.level ? curr : acc),
    uvLevels[0],
  );
};

/* ================= FEELS LIKE ================= */
export const getFeelsLikeDescription = (
  temp?: number,
  tempApparent?: number,
): string => {
  if (temp == null || tempApparent == null) return "";

  const diff = Math.abs(temp - tempApparent);

  if (diff <= 0.5) return "Similar to the actual temperature.";
  if (tempApparent > temp) return "Humidity is making it feel warmer.";
  if (tempApparent < temp) return "Wind is making it feel cooler.";

  return "";
};

/* ================= PARSER ================= */
export const parseWeatherData = (
  weather: WeatherData | null | undefined,
): ParsedWeatherData => {
  const daily = weather?.timelines?.daily?.[0]?.values || {};
  const hourly = weather?.timelines?.hourly?.[0]?.values || {};
  const minutely = weather?.timelines?.minutely?.[0]?.values || {};

  const subtitle = getWeatherDescription(hourly.weatherCode, hourly.windSpeed);

  const condition = getWeatherCategory(
    hourly.weatherCode ?? 0,
    hourly.windSpeed,
    weather?.timelines?.hourly?.[0]?.time ?? "",
    daily.sunriseTime ?? "",
    daily.sunsetTime ?? "",
  );

  const uv = getUVDescription(minutely.uvIndex || 0);

  return {
    condition,
    subtitle,
    temperature: hourly.temperature ?? 0,
    temperatureMin: daily.temperatureMin ?? 0,
    temperatureMax: daily.temperatureMax ?? 0,
    uvIndex: minutely.uvIndex ?? 0,
    uvLabel: uv.label,
    uvMessage: uv.message,
    windSpeed: hourly.windSpeed ?? 0,
    windGust: hourly.windGust ?? 0,
    windDirection: hourly.windDirection ?? 0,
    precipitationProbability: minutely.precipitationProbability ?? 0,
    precipitationProbabilityAvg: daily.precipitationProbabilityAvg ?? 0,
    humidity: hourly.humidity ?? 0,
    dewPoint: hourly.dewPoint ?? 0,
    visibility: hourly.visibility ?? 0,
    pressureSurfaceLevel: hourly.pressureSurfaceLevel ?? 0,
    temperatureApparent: hourly.temperatureApparent ?? 0,
    temperatureAvg: daily.temperatureAvg ?? 0,
    sunsetTime: daily.sunsetTime,
    sunriseTime: daily.sunriseTime,
    feelsLike: getFeelsLikeDescription(
      hourly.temperature,
      hourly.temperatureApparent,
    ),
  };
};

export const useSelectedItembyClick = (place: Place, dispatch: AppDispatch) => {
  const details: SelectedLocation = {
    name: place?.name,
    country: place?.address?.country,
    country_code: place?.address?.country_code?.toUpperCase(),
    address: place?.display_name,
    lat: place?.lat,
    lng: place?.lon,
  };

  const getTimezone = getTimezonesByCountry(details?.country_code || "");
  const timezone = getTimezone?.[0] || "UTC";

  dispatch(setAddBtn(true));
  dispatch(setSearchPanelOpen(false));
  dispatch(setLocation(details));
  dispatch(setTimezone(timezone));
  dispatch(fetchWeather(`${details?.lat},${details?.lng}`, details));
};
