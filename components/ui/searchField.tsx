"use client";

import { useState, useRef, useEffect } from "react";
import Icon from "./icon";

import { useDispatch } from "react-redux";
import { AppDispatch } from "@/redux/store";
import { useSelectedItembyClick } from "@/lib/util";
import {
  setSearchPanelOpen,
  setSearchResultState,
  setSearchValueState,
} from "@/redux/features/mainSlice";
import SearchList from "../SearchList";

interface SearchFieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
  className?: string;
}

interface Place {
  place_id?: string;
  name?: string;
  lat?: number;
  lon?: number;
  display_name?: string;
  address?: {
    country?: string;
    country_code?: string;
    state?: string;
    city?: string;
  };
}

export default function SearchField({
  className,
  type = "text",
  id,
  value,
  defaultValue,
  onChange,
  ...props
}: SearchFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  const dispatch = useDispatch<AppDispatch>();

  const [loading, setLoading] = useState(false);
  const [searchValue, setSearchValue] = useState("");
  const [searchResult, setSearchResult] = useState<Place[]>([]);

  const [internalValue, setInternalValue] = useState(
    String(defaultValue ?? ""),
  );

  const currentValue =
    value !== undefined ? String(value ?? "") : internalValue;

  useEffect(() => {
    const query = searchValue.trim();

    abortControllerRef.current?.abort();

    if (query.length < 3) {
      setLoading(false);
      setSearchResult([]);
      dispatch(setSearchResultState([]));
      return;
    }

    const controller = new AbortController();
    abortControllerRef.current = controller;

    setLoading(true);
    setSearchResult([]);
    dispatch(setSearchResultState([]));

    const timer = setTimeout(async () => {
      try {
        const url = new URL("https://photon.komoot.io/api/");

        url.searchParams.set("q", query);
        url.searchParams.set("limit", "12");
        url.searchParams.set("lang", "en");

        const response = await fetch(url.toString(), {
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error(response.statusText);
        }

        const data = await response.json();

        if (controller.signal.aborted) return;

        const places: Place[] = data.features.map((feature: any) => {
          const properties = feature.properties;
          const coordinates = feature.geometry.coordinates;

          const city =
            properties.city ||
            properties.town ||
            properties.village ||
            properties.county ||
            "";

          const displayName = [
            properties.name,
            properties.street,
            properties.housenumber,
            city,
            properties.state,
            properties.country,
          ]
            .filter(Boolean)
            .filter((value, index, array) => array.indexOf(value) === index)
            .join(", ");

          return {
            place_id: `${properties.osm_type}-${properties.osm_id}`,
            name: properties.name || city,
            lat: coordinates[1],
            lon: coordinates[0],
            display_name: displayName,
            address: {
              country: properties.country,
              country_code: properties.countrycode,
              state: properties.state,
              city,
            },
          };
        });

        setSearchResult(places);
        dispatch(setSearchResultState(places));
      } catch (error) {
        if (error instanceof Error && error.name === "AbortError") {
          return;
        }

        console.error("Photon search error:", error);

        setSearchResult([]);
        dispatch(setSearchResultState([]));
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      }
    }, 350);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [searchValue, dispatch]);

  const onSearchChange = (value: string) => {
    dispatch(setSearchPanelOpen(true));
    dispatch(setSearchValueState(value));
    setSearchValue(value);
  };

  const handleClear = () => {
    setInternalValue("");
    setSearchValue("");

    dispatch(setSearchValueState(""));
    dispatch(setSearchResultState([]));
    dispatch(setSearchPanelOpen(false));

    setSearchResult([]);
    setLoading(false);

    abortControllerRef.current?.abort();

    inputRef.current?.focus();
  };

  useEffect(() => {
    dispatch(setSearchValueState(""));
    dispatch(setSearchResultState([]));
    dispatch(setSearchPanelOpen(false));

    return () => {
      abortControllerRef.current?.abort();
    };
  }, [dispatch]);

  return (
    <div data-auth-animation className="space-y-2">
      <div className="relative">
        <span className="z-1 absolute left-4 top-1/2 flex -translate-y-1/2 items-center justify-center pointer-events-none">
          <Icon name="search" size={20} color="text-white" />
        </span>

        <input
          {...props}
          ref={inputRef}
          id={id}
          name="search"
          type={type}
          value={currentValue}
          onChange={(event) => {
            setInternalValue(event.target.value);
            onSearchChange(event.target.value);
            onChange?.(event);
          }}
          placeholder="Search"
          onClick={() => {
            if (searchValue.length > 0) {
              dispatch(setSearchPanelOpen(true));
            }
          }}
          className={[
            className,
            "liquid-glass",
            "w-full rounded-3xl size-11",
            "px-4 py-3 pl-11",
            "outline-none",
            "placeholder:text-white/60",
            "transition-[border-color,box-shadow]! duration-200!",
            "focus:border-accent!",
            "focus:ring-3! focus:ring-accent! focus:outline-none!",
            "border-border",
            currentValue ? "pr-12" : "",
          ].join(" ")}
        />

        {currentValue.length > 0 && (
          <button
            type="button"
            onClick={handleClear}
            className="absolute top-1/2 right-3.5 flex -translate-y-1/2 cursor-pointer items-center justify-center text-white/60"
            aria-label="Clear input"
          >
            <Icon
              name="cancel"
              fill
              size={20}
              weight={500}
              color="text-white"
            />
          </button>
        )}
      </div>

      <SearchList
        className="mt-4"
        value={searchValue}
        result={searchResult}
        loading={loading}
        onClick={(place: Place) => useSelectedItembyClick(place, dispatch)}
      />
    </div>
  );
}
