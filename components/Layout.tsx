"use client";

import { useRef } from "react";
import { motion } from "framer-motion";
import { useSelector, useDispatch } from "react-redux";

import Content from "./Content";
import Sidebar from "./ui/sidebar";

import { RootState } from "@/redux/store";
import {
  setAddBtn,
  setModalOpen,
  setModalValue,
  setWeatherListByLocations,
  toggleSidebar,
} from "@/redux/features/mainSlice";
import { getWeatherTheme, parseWeatherData } from "@/lib/util";

export default function AnimatedLayout() {
  const dispatch = useDispatch();
  const isOpen = useSelector((state: RootState) => state.main.isOpen);
  const addLocationData = useSelector(
    (state: RootState) => state?.weather?.addLocationData,
  );
  //   const condition = weather?.data?.timelines?.hourly?.[0]?.values?.weatherCode;
  // const readableCondition = getWeatherDescription(condition);
  // const theme = getWeatherTheme(readableCondition);
  // const searchValue = useSelector((state) => state.main.searchValue);
  // const isSearchPanelOpen = useSelector(
  //   (state) => state.main.isSearchPanelOpen,
  // );
  // const searchResultValue = useSelector(
  //   (state) => state.main.searchResultValue,
  // );
  const timezone = useSelector((state: RootState) => state?.main?.timezone);
  const showAddBtn = useSelector((state: RootState) => state?.main?.showAddBtn);
  const location = useSelector((state: RootState) => state?.main?.location);
  const loading = useSelector((state: RootState) => state?.weather?.loading);
  const weather = useSelector((state: RootState) => state?.weather?.data);
  const weatherData = parseWeatherData(weather);
  const weatherListByLocations = useSelector(
    (state: RootState) => state?.main?.weatherListByLocations,
  );

  const theme = getWeatherTheme(weatherData?.subtitle);

  const getColors = `${theme.bg} ${theme.text}`;

  const contentRef = useRef<HTMLDivElement | null>(null);

  const onWidgetClick = (id: number) => {
    dispatch(setModalOpen(true));
    dispatch(setModalValue(id));
  };

  return (
    <div className={`${getColors} h-screen overflow-hidden flex`}>
      <Sidebar
        isOpen={isOpen}
        setIsOpen={() => dispatch(toggleSidebar())}
        weatherLocations={weatherListByLocations}
      />

      <motion.div
        ref={contentRef}
        animate={{
          marginLeft: isOpen ? "var(--sidebar-width)" : 0,
        }}
        transition={{ type: "spring", stiffness: 200, damping: 25 }}
        className="relative overflow-auto hide-scrollbar flex-1 text-white [--sidebar-width:100%] md:[--sidebar-width:19.1rem] lg:[--sidebar-width:23.1rem]"
      >
        <Content
          isOpen={isOpen}
          loading={loading}
          showAddBtn={showAddBtn}
          timezone={timezone}
          color={getColors}
          location={location}
          weatherData={weatherData}
          weather={weather}
          contentRef={contentRef}
          onOpen={() => dispatch(toggleSidebar())}
          onAdd={() => {
            if (addLocationData) dispatch(setWeatherListByLocations(addLocationData));
            setTimeout(() => {
              dispatch(setAddBtn(false));
            }, 400);
          }}
          onWidgetClick={onWidgetClick}
        />
      </motion.div>
    </div>
  );
}
