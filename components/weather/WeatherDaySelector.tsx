"use client";

import moment from "moment-timezone";
import type { DailyForecastDay } from "./dailyForecast";

interface WeatherDaySelectorProps {
  days: DailyForecastDay[];
  selectedIndex: number;
  timezone: string;
  onSelect: (index: number) => void;
}

export default function WeatherDaySelector({
  days,
  selectedIndex,
  timezone,
  onSelect,
}: WeatherDaySelectorProps) {
  return (
    <div
      className="w-full overflow-x-auto overscroll-x-contain px-4 pb-2 hide-scrollbar"
      aria-label="10-day forecast days"
    >
      <div
        className="flex min-w-max gap-2"
        role="radiogroup"
        aria-label="Select forecast day"
      >
        {days.map((day, index) => {
          const date = moment(day.time).tz(timezone);
          const isSelected = selectedIndex === index;
          const isToday = date.isSame(moment().tz(timezone), "day");

          return (
            <button
              key={day.time}
              type="button"
              role="radio"
              aria-checked={isSelected}
              aria-label={`${date.format("dddd, MMMM D")}${day.estimated ? ", estimated" : ""}`}
              onClick={() => onSelect(index)}
              className="flex w-10 shrink-0 flex-col items-center gap-2 text-xs"
            >
              <span className="text-xs text-white">
                {date.format("ddd").slice(0, 1)}
              </span>
              <span
                className={`flex size-9 items-center justify-center rounded-full transition-colors duration-300 ease-in-out ${
                  isSelected && isToday
                    ? "bg-cyan text-background-secondary"
                    : isSelected
                      ? "bg-white text-background-secondary"
                      : isToday
                        ? "text-cyan"
                        : "text-white"
                }`}
              >
                {date.format("D")}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
