import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import { getWeatherDescription } from "@/lib/util";
import { updateLocation } from "./mainSlice";

/* ================= TYPES ================= */

interface WeatherData {
  timelines?: {
    hourly?: WeatherPoint[];
    daily?: WeatherPoint[];
    minutely?: WeatherPoint[];
  };
}

export interface WeatherPoint {
  time: string;
  values: Record<string, number | string | undefined>;
}

interface LocationPayload {
  name: string;
  country: string;
  address: string;
  lat: number;
  lng: number;
  time: string;
  temp: number;
  tempLow: number;
  tempHigh: number;
  condition: string;
}

interface WeatherState {
  loading: boolean;
  data: WeatherData | null;
  addLocationData: LocationPayload | null;
  error: string | null;
}

/* ================= INITIAL STATE ================= */

const WEATHER_API_KEY = "xT0d6ID8TaCB1T1HB8EZg8Pn1eLH24Rk";
// const WEATHER_API_KEY = "FUibTfBTbC0dDUi2yMYCyJfpuXPXFmlz";

const initialState: WeatherState = {
  loading: false,
  data: null,
  addLocationData: null,
  error: null,
};

/* ================= SLICE ================= */

const weatherSlice = createSlice({
  name: "weather",
  initialState,
  reducers: {
    fetchWeatherStart: (state) => {
      state.loading = true;
    },

    fetchWeatherSuccess: (state, action: PayloadAction<WeatherData>) => {
      state.loading = false;
      state.data = action.payload;
    },

    setAddLocationData: (state, action: PayloadAction<LocationPayload>) => {
      state.loading = false;
      state.addLocationData = action.payload;
    },

    fetchWeatherFailure: (state, action: PayloadAction<string>) => {
      state.loading = false;
      state.error = action.payload;
    },
  },
});

/* ================= EXPORT ACTIONS ================= */

export const {
  fetchWeatherStart,
  fetchWeatherSuccess,
  setAddLocationData,
  fetchWeatherFailure,
} = weatherSlice.actions;

/* ================= THUNK ================= */

// minimal typing (clean + works everywhere)
export const fetchWeather =
  (location: string, locationDetails?: any, item?: any) =>
  async (dispatch: any) => {
    dispatch(fetchWeatherStart());

    try {
      const params = new URLSearchParams({
        location,
        timesteps: "1h,1d,1m",
        units: "metric",
        apikey: WEATHER_API_KEY,
      });
      const response = await fetch(
        `https://api.tomorrow.io/v4/weather/forecast?${params.toString()}`,
      );

      if (response.ok) {
        const result = await response.json();

        const dailyData = result?.timelines?.daily?.[0];
        const hourlyData = result?.timelines?.hourly?.[0];

        dispatch(fetchWeatherSuccess(result));

        if (locationDetails) {
          const locationObj: LocationPayload = {
            name: locationDetails.name,
            country: locationDetails.country,
            address: locationDetails.address,
            lat: locationDetails?.lat,
            lng: locationDetails?.lng,
            time: dailyData?.time,
            temp: Math.round(hourlyData?.values?.temperature),
            tempLow: Math.round(dailyData?.values?.temperatureMin),
            tempHigh: Math.round(dailyData?.values?.temperatureMax),
            condition: getWeatherDescription(
              hourlyData?.values?.weatherCode,
              hourlyData?.values?.windSpeed,
            ),
          };

          dispatch(setAddLocationData(locationObj));
        } else if (item) {
          const res = {
            ...item,
            time: dailyData?.time,
            temp: Math.round(hourlyData?.values?.temperature),
            tempLow: Math.round(dailyData?.values?.temperatureMin),
            tempHigh: Math.round(dailyData?.values?.temperatureMax),
            condition: getWeatherDescription(
              hourlyData?.values?.weatherCode,
              hourlyData?.values?.windSpeed,
            ),
          };

          dispatch(updateLocation(res));
        }
      } else {
        console.warn(response.statusText);
      }
    } catch (error: any) {
      dispatch(fetchWeatherFailure(error?.message || "Something went wrong"));
    }
  };

/* ================= EXPORT REDUCER ================= */

export default weatherSlice.reducer;
