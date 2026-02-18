"use client";

import dynamic from "next/dynamic";

// Avoid SSR issues with Leaflet (window is undefined)
export const MapContainer = dynamic(
  () => import("react-leaflet").then((m) => m.MapContainer),
  { ssr: false }
);

export const TileLayer = dynamic(
  () => import("react-leaflet").then((m) => m.TileLayer),
  { ssr: false }
);

export const Marker = dynamic(() => import("react-leaflet").then((m) => m.Marker), {
  ssr: false,
});

export const Popup = dynamic(() => import("react-leaflet").then((m) => m.Popup), {
  ssr: false,
});

// Note: useMapEvents is a hook and cannot be dynamically imported
// Import it directly from react-leaflet in components that use it



