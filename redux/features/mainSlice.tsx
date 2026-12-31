import { createSlice, PayloadAction } from "@reduxjs/toolkit";

/* ================= TYPES ================= */

interface Location {
  [key: string]: any;
}

interface WeatherItem {
  id: number;
  name: string;
  country?: string;
  address?: string;
  lat: number;
  lng: number;
  time?: string;
  temp: number;
  tempLow: number;
  tempHigh: number;
  condition: string;
}

interface MainState {
  isOpen: boolean;
  isModalOpen: boolean;
  modalValue: number;
  isSearchPanelOpen: boolean;
  searchValue: string;
  searchResultValue: any[];
  location: Location;
  timezone: string;
  showAddBtn: boolean;
  weatherListByLocations: WeatherItem[];
  activeWeather: number;
  weatherMapModelRun: {
    referenceTime: string;
    validTime: string;
    fetchedAt: number;
  } | null;
}

/* ================= INITIAL STATE ================= */

const initialState: MainState = {
  isOpen: true,
  isModalOpen: false,
  modalValue: 0,
  isSearchPanelOpen: false,
  searchValue: "",
  searchResultValue: [],
  location: {},
  timezone: "",
  showAddBtn: false,
  weatherListByLocations: [],
  activeWeather: 0,
  weatherMapModelRun: null,
};

/* ================= SLICE ================= */

const mainSlice = createSlice({
  name: "main",
  initialState,
  reducers: {
    toggleSidebar: (state) => {
      state.isOpen = !state.isOpen;
    },

    setModalOpen: (state, action: PayloadAction<boolean>) => {
      state.isModalOpen = action.payload;
    },

    setModalValue: (state, action: PayloadAction<number>) => {
      state.modalValue = action.payload;
    },

    setSearchPanelOpen: (state, action: PayloadAction<boolean>) => {
      state.isSearchPanelOpen = action.payload;
    },

    setSearchValueState: (state, action: PayloadAction<string>) => {
      state.searchValue = action.payload;
    },

    setSearchResultState: (state, action: PayloadAction<any[]>) => {
      state.searchResultValue = action.payload;
    },

    setLocation: (state, action: PayloadAction<Location>) => {
      state.location = action.payload;
    },

    setTimezone: (state, action: PayloadAction<string>) => {
      state.timezone = action.payload;
    },

    setAddBtn: (state, action: PayloadAction<boolean>) => {
      state.showAddBtn = action.payload;
    },

    setWeatherListByLocations: (
      state,
      action: PayloadAction<Omit<WeatherItem, "id">>,
    ) => {
      const index = state.weatherListByLocations.findIndex(
        (item) => item.name === action.payload.name,
      );

      if (index === -1) {
        const len = state.weatherListByLocations.length;

        state.weatherListByLocations.push({
          id: len >= 1 ? len + 1 : 1,
          ...action.payload,
        });
      }
    },

    updateLocation: (state, action: PayloadAction<WeatherItem>) => {
      const index = state.weatherListByLocations.findIndex(
        (item) => item.name === action.payload.name,
      );

      if (index > -1) {
        state.weatherListByLocations[index] = action.payload;
      }
    },

    deleteLocation: (state, action: PayloadAction<number>) => {
      const index = state.weatherListByLocations.findIndex(
        (item) => item.id === action.payload,
      );

      if (index > -1) {
        state.weatherListByLocations.splice(index, 1);
      }
    },

    setActiveWeather: (state, action: PayloadAction<number>) => {
      state.activeWeather = action.payload;
    },

    setWeatherMapModelRun: (
      state,
      action: PayloadAction<MainState["weatherMapModelRun"]>,
    ) => {
      state.weatherMapModelRun = action.payload;
    },
  },
});

/* ================= EXPORTS ================= */

export const {
  toggleSidebar,
  setModalOpen,
  setSearchPanelOpen,
  setModalValue,
  setSearchValueState,
  setSearchResultState,
  setLocation,
  setTimezone,
  setAddBtn,
  setWeatherListByLocations,
  deleteLocation,
  updateLocation,
  setActiveWeather,
  setWeatherMapModelRun,
} = mainSlice.actions;

export default mainSlice.reducer;
