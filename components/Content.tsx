"use client";

import { useEffect, RefObject } from "react";

import { motion, AnimatePresence } from "framer-motion";
import Lenis from "lenis";

import Header from "./Header";
import MenuButton from "./MenuButton";
import ActionButton from "./ui/action-button";

import { HourlyForecast } from "./weather";
import Loader from "./ui/loader";

type Props = {
  contentRef: RefObject<HTMLDivElement | null>;
  loading: boolean;
  onOpen: () => void;
  onAdd: () => void;
  isOpen: boolean;
  showAddBtn: boolean;
  location: { name: string };
  weatherData: {};
  weather: {};
  color: "";
  timezone: "";
};

export default function Content({
  contentRef,
  loading,
  onOpen,
  onAdd,
  isOpen,
  weatherData,
  weather,
  location,
  color,
  timezone,
  showAddBtn,
}: Props) {
  useEffect(() => {
    if (!contentRef.current) return;

    const wrapper = contentRef.current;
    const content = wrapper.firstElementChild as HTMLElement;

    const lenis = new Lenis({
      wrapper,
      content,
      smoothWheel: true,
    });

    let rafId: number;

    const raf = (time: number) => {
      lenis.raf(time);
      rafId = requestAnimationFrame(raf);
    };

    rafId = requestAnimationFrame(raf);

    return () => {
      cancelAnimationFrame(rafId);
      lenis.destroy();
    };
  }, [contentRef]);

  return (
    <AnimatePresence mode="wait">
      {loading ? (
        <div className="h-dvh flex items-center justify-center">
          <Loader />
        </div>
      ) : (
        <div>
          <MenuButton
            icon="thumbnail_bar"
            open={isOpen}
            setOpen={onOpen}
            position="top-left"
          />

          {weather && Object.keys(weather).length > 0 ? (
            <div ref={contentRef} className="relative h-full overflow-hidden">
              {showAddBtn ? (
                <ActionButton
                  className={`absolute ${isOpen ? "left-0" : "left-14"} top-0 m-2 z-11`}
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
                  color={color}
                  contentRef={contentRef}
                  location={location?.name}
                  temp={Math.round(weatherData?.temperature)}
                  desc={weatherData?.subtitle}
                  high={Math.round(weatherData?.temperatureMax)}
                  low={Math.round(weatherData?.temperatureMin)}
                  degree="°"
                />

                <div
                  className={`w-full lg:px-30 ${isOpen ? "md:pl-4 md:pr-6" : "md:px-10"} px-6 mt-32`}
                >
                  <div className="w-full h-full grid xl:gap-4 md:gap-4 sm:gap-2.5 text-white">
                    {/* Hourly Forecast */}
                    <div
                      className={`relative ${
                        isOpen
                          ? "xl:col-span-8 xl:row-start-1 md:col-span-2 md:row-start-1"
                          : "xl:col-start-1 md:col-start-1 col-start-1 row-start-1 xl:col-span-4 md:col-span-4 col-span-2 row-span-1"
                      }`}
                    >
                      <HourlyForecast
                        hourlyData={weather}
                        timezone={timezone}
                        // onClick={() => onWidgetClick(0)}
                      />
                    </div>
                  </div>
                </div>
              </motion.div>
            </div>
          ) : (
            <div className="h-dvh flex items-center justify-center mx-auto">
              <h2 className="font-semibold text-2xl">
                Please search a place to check the weather.
              </h2>
            </div>
          )}
        </div>
      )}
    </AnimatePresence>
  );
}
