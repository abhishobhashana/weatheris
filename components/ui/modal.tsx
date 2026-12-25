"use client";

import { Fragment, useEffect, useMemo, useRef, useState } from "react";
import {
  Dialog,
  DialogPanel,
  DialogTitle,
  Listbox,
  ListboxButton,
  ListboxOption,
  ListboxOptions,
  Transition,
  TransitionChild,
} from "@headlessui/react";

import ActionButton from "./action-button";

import moment from "moment-timezone";
import data from "../../lib/data.json";

import Icon from "./icon";

import { useDispatch, useSelector } from "react-redux";
import { setModalOpen } from "@/redux/features/mainSlice";
import { Sunset } from "../icons";

interface WeatherData {
  temperature?: number;
  temperatureMax?: number;
  temperatureMin?: number;
  temperatureAvg?: number;
  uvIndex?: number;
  windSpeed?: number;
  windGust?: number;
  precipitationProbability?: number;
  humidity?: number;
  dewPoint?: number;
  visibility?: number;
  sunsetTime?: string | number | Date;
  sunriseTime?: string | number | Date;
  pressureSurfaceLevel?: number;
}

interface ModalProps {
  weatherData?: WeatherData;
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
    title: string | number;
    subTitle: string;
  };
}

const Modal = ({ weatherData = {} }: ModalProps) => {
  const modalRef = useRef<HTMLButtonElement>(null);

  const dispatch = useDispatch();
  const isModalOpen = useSelector((state: any) => state?.main?.isModalOpen);
  const initialModalValue = useSelector(
    (state: any) => state?.main?.modalValue || 0,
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

  useEffect(() => {
    setMapTypeLayer(mapTypes[initialModalValue] ?? mapTypes[0]);
  }, [initialModalValue, mapTypes]);

  const formatTime = (time?: string | number | Date) => {
    if (!time || !moment(time).isValid()) return "--";
    return moment(time).format("LT");
  };

  const getDetailsData = (): WeatherDetails => {
    switch (mapTypeLayer.id) {
      case 0:
        return {
          header: "Conditions",
          title: data.feels_like_temp,
          desc: data.feels_like_desc,
          icon: "thermostat",
          insight: {
            title: `${Math.round(weatherData.temperature ?? 0)}°`,
            subTitle: `H:${Math.round(weatherData.temperatureMax ?? 0)}° L:${Math.round(weatherData.temperatureMin ?? 0)}°`,
          },
        };

      case 1:
        return {
          header: data.uv_index,
          title: data.uv_index,
          desc: data.uv_index_desc,
          icon: "sunny",
          insight: {
            title: weatherData.uvIndex ?? "--",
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
            title: `${Math.round(weatherData.windSpeed ?? 0)} m/s`,
            subTitle: `Gusts: ${Math.round(weatherData.windGust ?? 0)} m/s`,
          },
        };

      case 3:
        return {
          header: data.precipitation,
          title: data.precipitation_intensity,
          desc: data.precipitation_desc,
          icon: "water_drop",
          insight: {
            title: `${weatherData.precipitationProbability ?? 0} mm`,
            subTitle: "Total for the day",
          },
        };

      case 4:
        return {
          header: data.humidity,
          title: data.relative_humidity,
          desc: data.humidity_desc,
          icon: "cool_to_dry",
          insight: {
            title: `${weatherData.humidity ?? 0}%`,
            subTitle: `Dew point: ${Math.round(weatherData.dewPoint ?? 0)}°`,
          },
        };

      case 5:
        return {
          header: data.visibility,
          title: data.visibility,
          desc: data.visibility_desc,
          icon: "visibility",
          insight: {
            title: `${Math.round(weatherData.visibility ?? 0)} km`,
            subTitle:
              (weatherData.visibility ?? 0) > 20
                ? "Perfectly clear view"
                : "Clear view",
          },
        };

      case 6:
        return {
          header: data.sunset,
          title: data.sunset,
          desc: data.visibility_desc,
          icon: "wb_twilight",
          insight: {
            title: formatTime(weatherData.sunsetTime),
            subTitle: `Sunrise tomorrow: ${formatTime(weatherData.sunriseTime)}`,
          },
        };

      case 7:
        return {
          header: data.pressure,
          title: data.pressure,
          desc: data.pressure_desc,
          icon: "speed",
          insight: {
            title: `${Math.round(weatherData.pressureSurfaceLevel ?? 0)} hPa`,
            subTitle: "Today",
          },
        };

      case 8:
        return {
          header: data.averages,
          title: data.averages,
          desc: data.avg_temp_desc,
          icon: "insert_chart",
          insight: {
            title: `${Math.round(weatherData.temperatureAvg ?? 0)}°`,
            subTitle: `Average high: ${Math.round(weatherData.temperatureMax ?? 0)}°`,
          },
        };

      default:
        return {
          header: mapTypeLayer.name,
          title: mapTypeLayer.name,
          desc: "",
          icon: mapTypeLayer.icon,
          insight: {
            title: "--",
            subTitle: "",
          },
        };
    }
  };

  const details = getDetailsData();

  const handleClose = () => {
    dispatch(setModalOpen(false));
    setMapTypeLayer(mapTypes[initialModalValue] ?? mapTypes[0]);
  };

  return (
    <Transition appear show={isModalOpen} as={Fragment}>
      <Dialog
        as="div"
        className="relative z-50"
        initialFocus={modalRef}
        onClose={handleClose}
      >
        <TransitionChild
          as={Fragment}
          enter="ease-out duration-300"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="ease-in duration-200"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div
            className="fixed inset-0 backdrop-blur-md bg-black/40"
            aria-hidden="true"
          />
        </TransitionChild>

        <TransitionChild
          as={Fragment}
          enter="transform transition ease-in-out duration-300"
          enterFrom="translate-y-full opacity-75"
          enterTo="translate-y-0 opacity-100"
          leave="transform transition ease-in-out duration-300"
          leaveFrom="translate-y-0 opacity-100"
          leaveTo="translate-y-full opacity-75"
        >
          <div className="fixed inset-0 flex items-end justify-center p-0 md:items-center md:p-4">
            <DialogPanel className="relative flex w-full max-w-md flex-col overflow-hidden transform shadow-xl transition-all rounded-t-4xl md:rounded-4xl min-h-[96dvh] md:min-h-[60dvh] lg:min-h-[90vh] max-h-[96dvh] lg:max-h-[90vh] bg-background-secondary">
              <div className="absolute top-0 z-20 flex w-full items-center justify-between p-3">
                <ActionButton
                  ref={modalRef}
                  icon="close"
                  label="Close modal"
                  size={26}
                  onClick={handleClose}
                  className="brightness-150"
                />

                <DialogTitle className="flex items-center gap-2 font-medium text-xl">
                  {details.title === "Sunset" ? (
                    <Sunset size={20} color="white" />
                  ) : (
                    <Icon name={details.icon} size={20} fill />
                  )}
                  {details.header}
                </DialogTitle>

                <span className="pl-12" />
              </div>

              <div className="z-10 flex h-full flex-col items-center pt-18">
                <div className="flex w-full items-center justify-between p-4">
                  <div className="flex flex-col">
                    <span className="text-3xl">{details.insight.title}</span>

                    <span className="text-white/40">
                      {details.insight.subTitle}
                    </span>
                  </div>

                  <Listbox
                    value={mapTypeLayer}
                    onChange={setMapTypeLayer}
                    by="id"
                  >
                    {({ open }) => (
                      <div className="relative mt-1.5">
                        <ListboxButton className="flex w-fit cursor-pointer items-center rounded-full bg-background-tertiary px-2 py-1.5 focus:outline-none">
                          {details.title === "Sunset" ? (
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
                          <ListboxOptions className="absolute -right-2 mt-2 py-2 overflow-auto rounded-3xl liquid-glass focus:outline-none backdrop-blur-md!">
                            {mapTypes.map((item) => (
                              <ListboxOption
                                key={item.id}
                                value={item}
                                className="relative flex gap-2.5 cursor-pointer select-none py-2.5 pl-12 pr-16"
                              >
                                {({ selected }) => (
                                  <>
                                    {selected && (
                                      <span className="absolute inset-y-0 left-5 flex items-center">
                                        <Icon name="check" size={18} />
                                      </span>
                                    )}

                                    <span className="flex items-center">
                                      {item.name === "Sunset" ? (
                                        <Sunset size={20} color="white" />
                                      ) : (
                                        <Icon name={item.icon} size={20} />
                                      )}
                                    </span>

                                    {item.subName ? (
                                      <div className="flex flex-col">
                                        <span className="block truncate">
                                          Conditions
                                        </span>

                                        <div className="flex items-center gap-2 truncate text-sm text-text-tertiary">
                                          {item.name}
                                          <Icon
                                            name="fiber_manual_record"
                                            size={5}
                                          />
                                          {item.subName}
                                        </div>
                                      </div>
                                    ) : (
                                      <span className="block truncate">
                                        {item.name}
                                      </span>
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

                <div className="flex w-full flex-col gap-2 p-4">
                  <span className="text-lg font-medium px-4.5">
                    {data.about} {details.title}
                  </span>

                  <span className="rounded-3xl bg-background-tertiary px-4 py-3">
                    {details.desc}
                  </span>
                </div>
              </div>
            </DialogPanel>
          </div>
        </TransitionChild>
      </Dialog>
    </Transition>
  );
};

export default Modal;
