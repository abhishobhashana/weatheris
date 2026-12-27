import { formatTime, getWeatherIconByCode, isNightTime } from "../../lib/util";
import moment from "moment-timezone";
import { Sunrise, Sunset } from "../icons";
import type { WeatherData, WeatherPoint } from "@/lib/util";

interface HourlyForecastProps {
  hourlyData?: WeatherData;
  timezone?: string;
}

export default function HourlyForecast({
  hourlyData,
  timezone = "UTC",
}: HourlyForecastProps) {
  const now = moment()?.tz(timezone)?.startOf("hour");
  const end = moment(now)?.tz(timezone)?.add(25, "hours");

  const filteredHourlyData = hourlyData?.timelines?.hourly?.filter(
    (hour: WeatherPoint) => {
      const hourTime = moment(hour.time).tz(timezone);
      return hourTime.isSameOrAfter(now) && hourTime.isBefore(end);
    },
  );

  return (
    <div className="w-full h-full flex items-center justify-between gap-7">
      {filteredHourlyData?.map((hour, index) => {
        const hourTime = moment(hour.time).tz(timezone);
        const isNow = hourTime.isSame(now, "hour");

        const matchedDaily = hourlyData?.timelines?.daily?.find((day) =>
          moment(day.time).isSame(hourTime, "day"),
        );

        const sunrise = moment(matchedDaily?.values?.sunriseTime).tz(timezone);
        const sunset = moment(matchedDaily?.values?.sunsetTime).tz(timezone);

        const isExactSunrise =
          hourTime.isSame(sunrise, "hour") && hourTime.isSameOrAfter(now);
        const isExactSunset =
          hourTime.isSame(sunset, "hour") && hourTime.isSameOrAfter(now);

        const isNight = isNightTime(hourTime, sunrise, sunset);

        const label = isNow ? "Now" : formatTime(hour.time, timezone);

        let valueLabel = `${Math.round(hour?.values?.temperature ?? 0)}°`;

        let icon = getWeatherIconByCode(
          hour?.values?.weatherCode ?? 0,
          Math.round(hour?.values?.windSpeed ?? 0),
          isNight,
        );

        if (isExactSunrise) {
          valueLabel = "Sunrise";
          icon = <Sunrise />;
        } else if (isExactSunset) {
          valueLabel = "Sunset";
          icon = <Sunset />;
        }

        return (
          <div
            key={index}
            className="w-full h-full flex flex-col items-center justify-between gap-3 last:pr-4 transition active:scale-[0.98]"
          >
            <span>{label}</span>
            <div>{icon}</div>
            <span>{valueLabel}</span>
          </div>
        );
      })}
    </div>
  );
}
