"use client";

import L from "leaflet";
import { useState } from "react";
import { useMapEvents } from "react-leaflet";
import { MapContainer, Marker, TileLayer } from "@/components/maps/leaflet";

const defaultIcon = new L.Icon({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  iconRetinaUrl:
    "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
});

function ClickHandler({
  onPick,
}: {
  onPick: (lat: number, lng: number) => void;
}) {
  useMapEvents({
    click(e) {
      onPick(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
}

export function MapPicker({
  initial,
  onChange,
  className,
  zoom = 13,
}: {
  initial: { lat: number; lng: number };
  onChange: (v: { lat: number; lng: number }) => void;
  className?: string;
  zoom?: number;
}) {
  const [pos, setPos] = useState(initial);

  function pick(lat: number, lng: number) {
    const next = { lat, lng };
    setPos(next);
    onChange(next);
  }

  return (
    <div className={className}>
      <MapContainer
        center={[pos.lat, pos.lng]}
        zoom={zoom}
        scrollWheelZoom={true}
        className="h-full w-full rounded-xl"
      >
        <TileLayer
          attribution='&copy; OpenStreetMap contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        <ClickHandler onPick={pick} />
        <Marker position={[pos.lat, pos.lng]} icon={defaultIcon} />
      </MapContainer>
    </div>
  );
}


