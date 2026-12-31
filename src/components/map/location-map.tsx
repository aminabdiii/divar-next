'use client';

import 'leaflet/dist/leaflet.css';

import type * as Leaflet from 'leaflet';
import { useEffect, useRef } from 'react';

import { cn } from '@/lib/utils/cn';
import type { PostCoordinates } from '@/types/api';

const PIN_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="30" height="42" viewBox="0 0 30 42"><path fill="#a62626" d="M15 1C7.3 1 1 7.2 1 14.8 1 24.6 15 41 15 41s14-16.4 14-26.2C29 7.2 22.7 1 15 1Z"/><circle cx="15" cy="15" r="5.5" fill="#fff"/></svg>`;
const TARGET_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="30" height="30" viewBox="0 0 30 30"><circle cx="15" cy="15" r="14" fill="#fff"/><path fill="#a62626" fill-rule="evenodd" d="M15 29C7.3 29 1 22.7 1 15S7.3 1 15 1s14 6.3 14 14-6.3 14-14 14Zm0-24.2C9.4 4.8 4.8 9.4 4.8 15S9.4 25.2 15 25.2 25.2 20.6 25.2 15 20.6 4.8 15 4.8Z"/><circle cx="15" cy="15" r="5" fill="#a62626"/></svg>`;

function iconFor(L: typeof Leaflet, privacy: boolean) {
  const svg = privacy ? TARGET_SVG : PIN_SVG;
  return L.icon({
    iconUrl: `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`,
    iconSize: privacy ? [30, 30] : [30, 42],
    iconAnchor: privacy ? [15, 15] : [15, 42],
  });
}

type LocationMapProps = {
  center: PostCoordinates;
  mode?: 'view' | 'picker';
  onChange?: (coordinates: PostCoordinates) => void;
  privacy?: boolean;
  className?: string;
  ariaLabel?: string;
};

export function LocationMap({
  center,
  mode = 'view',
  onChange,
  privacy = false,
  className,
  ariaLabel = 'نقشه موقعیت',
}: LocationMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const onChangeRef = useRef(onChange);
  const privacyRef = useRef(privacy);
  const mapRef = useRef<Leaflet.Map | null>(null);
  const markerRef = useRef<Leaflet.Marker | null>(null);
  const leafletRef = useRef<typeof Leaflet | null>(null);
  const initialCenterRef = useRef(center);

  useEffect(() => {
    onChangeRef.current = onChange;
  }, [onChange]);

  useEffect(() => {
    privacyRef.current = privacy;
    const L = leafletRef.current;
    const marker = markerRef.current;
    if (L && marker) marker.setIcon(iconFor(L, privacy));
  }, [privacy]);

  useEffect(() => {
    let disposed = false;
    let map: Leaflet.Map | null = null;

    async function setup() {
      if (!containerRef.current) return;
      const L = await import('leaflet');
      if (disposed || !containerRef.current) return;

      leafletRef.current = L;
      const initial = initialCenterRef.current;
      map = L.map(containerRef.current, {
        center: [initial.x, initial.y],
        zoom: mode === 'picker' ? 14 : 15,
        zoomControl: true,
        scrollWheelZoom: false,
      });
      mapRef.current = map;

      L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
        maxZoom: 19,
        attribution: '&copy; OpenStreetMap contributors',
      }).addTo(map);

      const marker = L.marker([initial.x, initial.y], {
        icon: iconFor(L, privacyRef.current),
        keyboard: false,
      }).addTo(map);
      markerRef.current = marker;

      if (mode === 'picker') {
        map.on('move', () => {
          if (!map) return;
          const next = map.getCenter();
          const coordinates = { x: next.lat, y: next.lng };
          marker.setLatLng(next);
          onChangeRef.current?.(coordinates);
        });
      }
    }

    void setup();

    return () => {
      disposed = true;
      markerRef.current = null;
      mapRef.current = null;
      leafletRef.current = null;
      map?.remove();
    };
  }, [mode]);

  return (
    <div
      ref={containerRef}
      className={cn('location-map', className)}
      role="application"
      aria-label={ariaLabel}
    />
  );
}
