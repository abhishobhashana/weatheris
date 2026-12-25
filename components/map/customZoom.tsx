"use client";

import { useEffect, useState } from "react";
import { useMap } from "react-leaflet";
import Icon from "@/components/ui/icon";

const CustomZoom = () => {
  const map = useMap();

  const [disableZoomIn, setDisableZoomIn] = useState<boolean>(false);
  const [disableZoomOut, setDisableZoomOut] = useState<boolean>(false);

  useEffect(() => {
    const updateDisableStatus = (): void => {
      const currentZoom = map.getZoom();
      const minZoom = map.getMinZoom();
      const maxZoom = map.getMaxZoom();

      setDisableZoomIn(currentZoom >= maxZoom);
      setDisableZoomOut(currentZoom <= minZoom);
    };

    map.on("zoom", updateDisableStatus);
    updateDisableStatus();

    return () => {
      map.off("zoom", updateDisableStatus);
    };
  }, [map]);

  const zoomIn = (): void => {
    if (!disableZoomIn) {
      map.zoomIn();
    }
  };

  const zoomOut = (): void => {
    if (!disableZoomOut) {
      map.zoomOut();
    }
  };

  return (
    <div className="absolute bottom-2.5 right-2.5 hidden lg:flex w-fit items-center bg-light-white dark:bg-secondary shadow-md rounded-2xl">
      <button
        type="button"
        className="map-btn-dark flex size-10 items-center justify-center disabled:opacity-40"
        disabled={disableZoomOut}
        aria-label="Zoom out"
        onClick={zoomOut}
      >
        <Icon name="remove" />
      </button>

      <button
        type="button"
        className="map-btn-dark flex size-10 items-center justify-center disabled:opacity-40"
        disabled={disableZoomIn}
        aria-label="Zoom in"
        onClick={zoomIn}
      >
        <Icon name="add" />
      </button>
    </div>
  );
};

export default CustomZoom;
