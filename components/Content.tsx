"use client";

import { RefObject, useState } from "react";

import { motion, AnimatePresence } from "framer-motion";

import { DailyForecast, HourlyForecast, Precipitation, Wind } from "./weather";
import CircularGauge from "./weather/circularGuage";

import MenuButton from "./MenuButton";

import ActionButton from "./ui/action-button";
import Loader from "./ui/loader";
import Header from "./ui/header";
import Widget from "./ui/widget";
import WidgetContent from "./ui/widget-content";
import Modal from "./ui/modal";
import WeatherModalContent from "./weather/WeatherModalContent";

import moment from "moment-timezone";
import { useSelector } from "react-redux";

import data from "../lib/data.json";
import type { ParsedWeatherData, WeatherData } from "@/lib/util";
import type { RootState } from "@/redux/store";

interface LocationInfo {
  name?: string;
  address?: string;
}

type Props = {
  contentRef: RefObject<HTMLDivElement | null>;
  loading: boolean;
  onOpen: () => void;
  onAdd: () => void;
  onWidgetClick: (id: number) => void;
  modalOpen: boolean;
  onModalClose: () => void;
  isOpen: boolean;
  showAddBtn: boolean;
  location: LocationInfo & {
    lat?: number;
    lng?: number;
    [key: string]: unknown;
  };
  weatherData: ParsedWeatherData;
  weather: WeatherData | null;
  color: string;
  timezone: string;
};

export default function Content({
  contentRef,
  loading,
  onOpen,
  onAdd,
  onWidgetClick,
  modalOpen,
  onModalClose,
  isOpen,
  weatherData,
  weather,
  location,
  color,
  timezone,
  showAddBtn,
}: Props) {
  const modalValue = useSelector((state: RootState) => state.main.modalValue);
  const [selectedForecastDate, setSelectedForecastDate] = useState<
    string | null
  >(null);
  const openWidget = (id: number) => {
    setSelectedForecastDate(null);
    onWidgetClick(id);
  };
  const cardClasses = (base: string, open: string, closed: string) =>
    `relative ${base} ${isOpen ? open : closed}`;

  return (
    <AnimatePresence mode="wait">
      {loading ? (
        <div className="h-dvh flex items-center justify-center">
          <Loader />
        </div>
      ) : (
        <>
          <MenuButton
            icon="thumbnail_bar"
            open={isOpen}
            setOpen={onOpen}
            position="top-left"
          />

          {weather && Object.keys(weather).length > 0 ? (
            <div className="relative min-h-dvh h-full w-full">
              {showAddBtn ? (
                <ActionButton
                  className={`fixed top-2 z-40 ${
                    isOpen
                      ? "left-[calc(var(--sidebar-width)+0.5rem)]"
                      : "left-16"
                  }`}
                  icon="add_2"
                  label="Add Location"
                  onClick={onAdd}
                />
              ) : null}

              <motion.div
                key={weatherData?.temperature}
                initial={{
                  opacity: 0,
                  scale: 0.9,
                }}
                animate={{
                  opacity: 1,
                  scale: 1,
                }}
                transition={{
                  duration: 0.2,
                  ease: [0.22, 1, 0.36, 1],
                }}
              >
                <Header
                  contentRef={contentRef}
                  color={color}
                  location={location?.name ?? ""}
                  temp={Math.round(weatherData.temperature)}
                  desc={weatherData.subtitle}
                  high={Math.round(weatherData.temperatureMax)}
                  low={Math.round(weatherData.temperatureMin)}
                  degree="°"
                />

                <div className="grid grid-cols-12 xl:gap-4 lg:gap-4 md:gap-2.5 gap-2.5 xl:px-40 lg:px-12 md:px-8 px-4 mt-32 pb-6">
                  {/* Hourly Forecast */}
                  <div
                    className={cardClasses(
                      "col-span-12 row-start-1 row-span-1",
                      "xl:col-span-12 xl:row-start-1 md:col-span-12 md:row-start-1",
                      "xl:col-start-1 md:col-start-1 xl:col-span-8 md:col-span-12",
                    )}
                  >
                    <Widget
                      large
                      className="xl:max-w-full md:min-w-full"
                      contentClassName="overflow-x-scroll hide-scrollbar focus:outline-none"
                      icon="schedule"
                      title={data.hourly_forecast}
                      onClick={() => openWidget(0)}
                    >
                      <HourlyForecast
                        hourlyData={weather}
                        timezone={timezone}
                      />
                    </Widget>
                  </div>

                  {/* Precipitation */}
                  <div
                    className={cardClasses(
                      "col-span-12 row-start-3",
                      "xl:col-span-6 xl:row-start-2 xl:col-start-7 xl:row-end-2 lg:col-start-7 lg:col-span-6 lg:row-start-2 lg:row-end-5 xl:row-span-2 lg:row-span-4 md:row-start-3",
                      "xl:col-start-9 md:col-start-7 xl:col-span-4 md:col-span-6 xl:row-start-1 md:row-start-2 xl:row-end-3 md:row-end-5 xl:row-span-2 md:row-span-4",
                    )}
                  >
                    <Widget
                      large
                      contentClassName="min-h-92"
                      icon="beach_access"
                      fill
                      title={data.precipitation}
                      onClick={() => openWidget(9)}
                    >
                      <Precipitation
                        location={location}
                        temp={Math.round(weatherData?.temperature)}
                      />
                    </Widget>
                  </div>

                  {/* Daily Forecast */}
                  <div
                    className={cardClasses(
                      "col-span-12 row-start-2",
                      "xl:col-span-6 xl:row-span-2 xl:row-start-2 lg:col-start-1 lg:row-start-2 lg:row-end-6 lg:col-span-6 lg:row-span-4 md:col-span-12 md:row-start-2",
                      "xl:col-start-1 md:col-start-1 xl:row-start-2 md:row-start-2 md:row-end-6 xl:col-span-4 md:col-span-6 xl:row-span-3 md:row-span-4",
                    )}
                  >
                    <Widget
                      large
                      icon="calendar_month"
                      title={data["10Day_forecast"]}
                      onClick={() => openWidget(0)}
                    >
                      <DailyForecast
                        dailyData={weather}
                        onDaySelect={(day) => {
                          setSelectedForecastDate(day.time);
                          onWidgetClick(0);
                        }}
                      />
                    </Widget>
                  </div>

                  {/* Wind */}
                  <div
                    className={cardClasses(
                      "col-span-12 row-span-1 row-start-4",
                      "xl:col-span-6 xl:row-start-3 xl:col-start-7 lg:col-start-7 lg:row-start-5 lg:col-span-6 md:col-span-12 md:row-start-4",
                      "xl:col-start-5 md:col-start-7 xl:row-start-2 md:row-start-5 xl:col-span-4 md:col-span-6",
                    )}
                  >
                    <Widget
                      large
                      contentClassName="flex-row items-center gap-4"
                      icon="air"
                      title={data.wind}
                      onClick={() => openWidget(2)}
                    >
                      <Wind
                        direction={weatherData?.windDirection}
                        speed={Math.round(weatherData?.windSpeed)}
                        gusts={Math.round(weatherData?.windGust)}
                      />
                    </Widget>
                  </div>

                  {/* Sunrise Widget */}
                  <div
                    className={cardClasses(
                      "col-span-6 row-span-1",
                      "xl:col-span-3 xl:row-start-4 xl:col-start-1 lg:row-start-6 lg:col-start-1 lg:col-span-3 md:col-start-1 md:row-start-5 md:col-span-6",
                      "xl:col-start-5 md:col-start-1 xl:row-start-3 xl:col-span-2 md:col-span-3",
                    )}
                  >
                    <Widget
                      icon="sunny"
                      fill
                      title={data.sunset}
                      onClick={() => openWidget(6)}
                    >
                      <WidgetContent
                        value={moment(weatherData?.sunsetTime).format("LT")}
                        description={`Sunrise: ${moment(
                          weatherData?.sunriseTime,
                        ).format("LT")}`}
                      />
                    </Widget>
                  </div>

                  {/* Precipitation Widget */}
                  <div
                    className={cardClasses(
                      "col-span-6 row-span-1",
                      "xl:col-span-3 xl:row-start-4 xl:col-start-4 lg:row-start-6 lg:col-start-4 lg:col-span-3 md:col-start-7 md:row-start-5 md:col-span-6",
                      "xl:col-start-7 xl:row-start-3 md:col-start-4 xl:col-span-2 md:col-span-3",
                    )}
                  >
                    <Widget
                      icon="water_drop"
                      fill
                      title={data.precipitation}
                      onClick={() => openWidget(3)}
                    >
                      <WidgetContent
                        value={`${weatherData?.precipitationProbability} mm`}
                        subValue="in last 24h"
                        description={`${Math.round(
                          weatherData?.precipitationProbabilityAvg,
                        )} expected in next 24h.`}
                      />
                    </Widget>
                  </div>

                  {/* Feels Like Widget */}
                  <div
                    className={cardClasses(
                      "col-span-6 row-span-1",
                      "xl:col-span-3 xl:row-start-4 xl:col-start-7 lg:col-start-7 lg:col-span-3 md:col-start-1 md:col-span-6",
                      "xl:col-start-9 xl:row-start-3 md:col-start-7 xl:col-span-2 md:col-span-3",
                    )}
                  >
                    <Widget
                      icon="thermostat"
                      title={data.feels_like}
                      onClick={() => openWidget(0)}
                    >
                      <WidgetContent
                        value={Math.round(weatherData?.temperatureApparent)}
                        degree="°"
                        subValue={`Actual: ${Math.round(
                          weatherData?.temperature,
                        )}°`}
                        description={weatherData?.feelsLike}
                      />
                    </Widget>
                  </div>

                  {/* UV Index Widget */}
                  <div
                    className={cardClasses(
                      "col-span-6 row-span-1",
                      "xl:col-span-3 xl:row-start-4 xl:col-start-10 lg:col-start-10 lg:col-span-3 md:col-start-7 md:col-span-6",
                      "xl:col-start-11 xl:row-start-3 md:col-start-10 xl:col-span-2 md:col-span-3",
                    )}
                  >
                    <Widget
                      icon="sunny"
                      fill
                      title={data.uv_index}
                      onClick={() => openWidget(1)}
                    >
                      <WidgetContent
                        value={weatherData?.uvIndex}
                        subValue={weatherData?.uvLabel}
                        description={weatherData?.uvMessage}
                      >
                        <div className="z-0 relative text-xl py-2 pointer-events-none">
                          <div className="h-1 w-full rounded bg-linear-to-r from-[#00e400] to-[#8f3f97]"></div>

                          <span
                            className={`absolute left-0 top-1/2 w-2 h-2 -translate-x-1/2 -translate-y-1/2 bg-white border-2 rounded-full cursor-pointer`}
                            style={{
                              left: `${
                                (weatherData?.uvIndex / 11) * 100 >= 100
                                  ? "100"
                                  : (weatherData?.uvIndex / 11) * 100
                              }%`,
                            }}
                          ></span>
                        </div>
                      </WidgetContent>
                    </Widget>
                  </div>

                  {/* Humidity Widget */}
                  <div
                    className={cardClasses(
                      "col-span-6 row-span-1",
                      "xl:col-span-3 xl:row-start-5 xl:col-start-1 lg:col-start-1 lg:row-start-7 lg:col-span-3 md:col-start-1 md:col-span-6",
                      "xl:col-start-5 xl:row-start-4 md:col-start-1 md:row-start-7 xl:col-span-2 md:col-span-3",
                    )}
                  >
                    <Widget
                      icon="cool_to_dry"
                      fill
                      title={data.humidity}
                      onClick={() => openWidget(4)}
                    >
                      <WidgetContent
                        value={`${weatherData?.humidity}%`}
                        description={`The dew point is ${Math.round(
                          weatherData?.dewPoint,
                        )}° right now.`}
                      />
                    </Widget>
                  </div>

                  {/* Visibility Widget */}
                  <div
                    className={cardClasses(
                      "col-span-6 row-span-1",
                      "xl:col-span-3 xl:row-start-5 xl:col-start-4 lg:col-start-4 lg:col-span-3 md:col-start-7 md:col-span-6",
                      "xl:col-start-7 xl:row-start-4 md:col-start-4 xl:col-span-2 md:col-span-3",
                    )}
                  >
                    <Widget
                      icon="visibility"
                      fill
                      weight={500}
                      title={data.visibility}
                      onClick={() => openWidget(5)}
                    >
                      <WidgetContent
                        value={`${Math.round(weatherData?.visibility)} km`}
                        description={
                          weatherData?.visibility > 20
                            ? "Perfectly clear view."
                            : "Clear view."
                        }
                      />
                    </Widget>
                  </div>

                  {/* Pressure Widgets */}
                  <div
                    className={cardClasses(
                      "col-span-6 row-span-1",
                      "xl:col-span-3 xl:row-start-5 xl:col-start-7 lg:col-start-7 lg:col-span-3 md:col-start-1 md:col-span-6",
                      "xl:col-start-9 xl:row-start-4 md:col-start-7 xl:col-span-2 md:col-span-3",
                    )}
                  >
                    <Widget
                      contentClassName="items-center"
                      icon="readiness_score"
                      title={data.pressure}
                      onClick={() => openWidget(7)}
                    >
                      <CircularGauge
                        size={140}
                        strokeWidth={20}
                        ticks={50}
                        tickLength={8}
                        value={
                          Math.round(weatherData?.pressureSurfaceLevel) < 950
                            ? 950
                            : Math.round(weatherData?.pressureSurfaceLevel) >
                                1050
                              ? 1050
                              : Math.round(weatherData?.pressureSurfaceLevel)
                        }
                        dotWidth={4}
                        dotHeight={20}
                        dotColor="#fff"
                        dotRadius={4}
                      />
                    </Widget>
                  </div>

                  {/* Averages Widgets */}
                  <div
                    className={cardClasses(
                      "col-span-6 row-span-1",
                      "xl:col-span-3 xl:row-start-5 xl:col-start-10 lg:col-start-10 lg:col-span-3 md:col-start-7 md:col-span-6",
                      "xl:col-start-11 xl:row-start-4 md:col-start-10 xl:col-span-2 md:col-span-3",
                    )}
                  >
                    <Widget
                      icon="insert_chart"
                      title={data.averages}
                      onClick={() => openWidget(8)}
                    >
                      <WidgetContent
                        value={Math.round(weatherData?.temperatureAvg)}
                        degree="°"
                      >
                        <div className="flex items-center justify-between">
                          <div className={`flex flex-col text-white/40`}>
                            <span>Today</span>
                            <span>Average</span>
                          </div>
                          <div className="flex flex-col items-center justify-between">
                            <span>{`H:${Math.round(weatherData?.temperatureMax)}°`}</span>
                            <span>{`L:${Math.round(weatherData?.temperatureMin)}°`}</span>
                          </div>
                        </div>
                      </WidgetContent>
                    </Widget>
                  </div>
                </div>

                <p className="mx-auto text-center md:max-w-sm max-w-xs mt-2 p-4 border-t border-white/60">
                  Weather for {location?.address}.
                </p>

                <Modal
                  open={modalOpen}
                  title="Weather details"
                  onClose={onModalClose}
                  panelClassName={
                    modalValue === 9 ? "xl:max-w-4xl md:max-w-xl" : undefined
                  }
                >
                  <WeatherModalContent
                    weather={weather}
                    timezone={timezone}
                    selectedDate={selectedForecastDate}
                    location={location}
                    temp={Math.round(weatherData?.temperature)}
                    windSpeed={Math.round(weatherData?.windSpeed)}
                    lowTemp={Math.round(weatherData?.temperatureMin)}
                    highTemp={Math.round(weatherData?.temperatureMax)}
                  />
                </Modal>
              </motion.div>
            </div>
          ) : (
            <div className="h-dvh flex items-center justify-center mx-auto">
              <h2 className="font-semibold text-2xl">
                Search for a city or airport.
              </h2>
            </div>
          )}
        </>
      )}
    </AnimatePresence>
  );
}
