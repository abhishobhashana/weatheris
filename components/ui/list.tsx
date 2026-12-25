"use client";

import { useState, useEffect, useRef } from "react";
import type { TouchEvent } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useDispatch, useSelector } from "react-redux";

import { AppDispatch, RootState } from "@/redux/store";
import {
  deleteLocation,
  setLocation,
  setActiveWeather,
} from "@/redux/features/mainSlice";
import { fetchWeather } from "@/redux/features/weatherSlice";
import { getWeatherTheme } from "@/lib/util";

interface WeatherItem {
  id: number;
  name: string;
  temp: number;
  condition: string;
  tempHigh: number;
  tempLow: number;
  lat: number;
  lng: number;
}

interface ListProps {
  items: WeatherItem[];
}

export function List({ items }: ListProps) {
  const dispatch = useDispatch<AppDispatch>();

  const [isEditList, setIsEditList] = useState(false);
  const [currentlySwiped, setCurrentlySwiped] = useState<
    WeatherItem["id"] | null
  >(null);

  const isActive = useSelector(
    (state: RootState) => state?.main?.activeWeather,
  );

  const handleDelete = (id: WeatherItem["id"]) => {
    dispatch(deleteLocation(id));
  };

  const handleSelect = (item: WeatherItem) => {
    dispatch(setLocation(item));
    dispatch(fetchWeather(`${item?.lat},${item?.lng}`, undefined, item));
    dispatch(setActiveWeather(item.id));
  };

  return (
    <>
      {items.length > 0 ? (
        <div className="flex flex-col gap-2.5 h-[calc(100vh-9.5rem)] overflow-auto">
          {/* Edit List Button */}
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => {
                setIsEditList((prev) => !prev);
                setCurrentlySwiped(null);
              }}
              className="text-sm font-medium text-white"
            >
              {isEditList ? "Done" : "Edit"}
            </button>
          </div>

          {/* Weather List */}
          {items.map((item) => (
            <ListItem
              key={item.id}
              item={item}
              onSelect={() => handleSelect(item)}
              onDelete={handleDelete}
              isActive={isActive === item.id}
              currentlySwiped={currentlySwiped}
              setCurrentlySwiped={setCurrentlySwiped}
              editMode={isEditList}
            />
          ))}
        </div>
      ) : null}
    </>
  );
}

interface ListItemProps {
  item: WeatherItem;
  onSelect: () => void;
  onDelete: (id: WeatherItem["id"]) => void;
  isActive: boolean;
  currentlySwiped: WeatherItem["id"] | null;
  setCurrentlySwiped: (id: WeatherItem["id"] | null) => void;
  editMode: boolean;
}

function ListItem({
  item,
  onSelect,
  onDelete,
  isActive,
  currentlySwiped,
  setCurrentlySwiped,
  editMode,
}: ListItemProps) {
  const [startX, setStartX] = useState(0);
  const [offsetX, setOffsetX] = useState(0);
  const [isSwiped, setIsSwiped] = useState(false);

  const { bg } = getWeatherTheme(item.condition);

  const itemRef = useRef<HTMLDivElement>(null);

  const handleTouchStart = (e: TouchEvent<HTMLDivElement>) => {
    setStartX(e.touches[0].clientX);
    setCurrentlySwiped(item.id);
  };

  const handleTouchMove = (e: TouchEvent<HTMLDivElement>) => {
    const deltaX = e.touches[0].clientX - startX;

    setOffsetX(deltaX < 0 ? Math.max(deltaX, -80) : 0);
  };

  const handleTouchEnd = () => {
    if (offsetX < -30) {
      setIsSwiped(true);
      setOffsetX(-80);
    } else {
      setIsSwiped(false);
      setOffsetX(0);
    }
  };

  const handleMinusClick = () => {
    setCurrentlySwiped(item.id);
    setIsSwiped(true);
    setOffsetX(-80);
  };

  useEffect(() => {
    const handleClickOutside = (e: globalThis.MouseEvent) => {
      if (itemRef.current && !itemRef.current.contains(e.target as Node)) {
        setIsSwiped(false);
        setOffsetX(0);
      }
    };

    document.addEventListener("click", handleClickOutside);

    return () => {
      document.removeEventListener("click", handleClickOutside);
    };
  }, []);

  useEffect(() => {
    if (currentlySwiped !== null && currentlySwiped !== item.id) {
      setIsSwiped(false);
      setOffsetX(0);
    }
  }, [currentlySwiped, item.id]);

  return (
    <div
      ref={itemRef}
      className="relative overflow-visible rounded-lg"
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
    >
      <AnimatePresence>
        {isSwiped && (
          <motion.div
            initial={{ x: 100, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: 100, opacity: 0 }}
            transition={{
              type: "spring",
              stiffness: 300,
              damping: 30,
            }}
            className="absolute right-0 top-0 z-10 flex h-full items-center rounded-2xl bg-red font-semibold"
          >
            <button
              type="button"
              onClick={() => onDelete(item.id)}
              className="h-full w-20 active:opacity-75"
            >
              Delete
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="flex items-start">
        <AnimatePresence>
          {editMode && (
            <motion.button
              key="minus"
              type="button"
              onClick={handleMinusClick}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.2 }}
              className="z-20 mt-2 mr-2 font-semibold text-red"
              aria-label="Mark for delete"
            >
              -
            </motion.button>
          )}
        </AnimatePresence>

        <motion.div
          className={`relative z-10 flex grow cursor-pointer flex-col gap-2 rounded-2xl ${bg} p-2.5 text-xs active:opacity-75 ${
            isActive ? "border-2 border-blue" : "border-0"
          }`}
          animate={{ x: offsetX }}
          transition={{
            type: "spring",
            stiffness: 300,
            damping: 30,
          }}
          onClick={onSelect}
        >
          <div className="flex w-full justify-between">
            <span className="text-lg font-medium leading-none">
              {item.name}
            </span>

            <span className="text-4xl">{item.temp}°</span>
          </div>

          <AnimatePresence>
            {!editMode && (
              <motion.div
                key="details"
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.3 }}
                className="overflow-hidden"
              >
                <div className="flex justify-between">
                  <span>{item.condition}</span>

                  <div className="flex gap-1">
                    <span>H:{item.tempHigh}°</span>
                    <span>L:{item.tempLow}°</span>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </div>
    </div>
  );
}
