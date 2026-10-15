'use client';

import React, { useEffect, useRef } from 'react';
import type LType from 'leaflet';

interface MapProps {
  markers: {
    id: string;
    label: string;
    coords: [number, number];
    type: 'pickup' | 'dropoff' | 'rider' | 'donor';
    detail?: string;
  }[];
  routes?: {
    from: [number, number];
    to: [number, number];
    color?: string;
  }[];
  heightClass?: string;
}

export default function RealMapLeaflet({ markers, routes, heightClass = 'h-80' }: MapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<LType.Map | null>(null);
  const layerRef = useRef<LType.LayerGroup | null>(null);

  useEffect(() => {
    if (!containerRef.current) return;
    let isMounted = true;

    import('leaflet').then((L) => {
      if (!isMounted || !containerRef.current) return;

      if (!mapRef.current) {
        const map = L.map(containerRef.current, {
          center: [3.8666, 11.5167], // Yaoundé
          zoom: 13,
          zoomControl: false,
        });

        // Crisp daylight medical tile layer (CartoDB Positron)
        L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', {
          attribution: '&copy; OpenStreetMap contributors &copy; CARTO',
          maxZoom: 19,
          subdomains: 'abcd',
        }).addTo(map);

        L.control.zoom({ position: 'topright' }).addTo(map);

        const layers = L.layerGroup().addTo(map);
        mapRef.current = map;
        layerRef.current = layers;
      }

      const map = mapRef.current;
      const layers = layerRef.current;
      if (!map || !layers) return;

      layers.clearLayers();

      // Render routes if any
      routes?.forEach((route) => {
        L.polyline([route.from, route.to], {
          color: route.color || '#DC2626',
          weight: 4,
          opacity: 0.9,
          dashArray: '6, 8',
          lineCap: 'round',
        }).addTo(layers);
      });

      // Render markers
      markers.forEach((m) => {
        let bg = '#DC2626';
        let text = '📍';

        if (m.type === 'pickup') {
          bg = '#DC2626';
          text = '🩸';
        } else if (m.type === 'dropoff') {
          bg = '#0F172A';
          text = '🏥';
        } else if (m.type === 'rider') {
          bg = '#059669';
          text = '🏍️';
        } else if (m.type === 'donor') {
          bg = '#EA580C';
          text = '❤️';
        }

        const icon = L.divIcon({
          className: 'custom-map-icon',
          html: `
            <div style="background-color: ${bg}; width: 32px; height: 32px; border-radius: 50%; display: flex; align-items: center; justify-content: center; box-shadow: 0 4px 10px rgba(0,0,0,0.25); border: 2.5px solid #FFFFFF;">
              <span style="font-size: 13px;">${text}</span>
            </div>
          `,
          iconSize: [32, 32],
          iconAnchor: [16, 16],
        });

        const marker = L.marker(m.coords, { icon }).addTo(layers);
        marker.bindPopup(`
          <div style="font-family: sans-serif; font-size: 12px; line-height: 1.4;">
            <strong style="color: #0F172A; display: block; font-size: 13px;">${m.label}</strong>
            ${m.detail ? `<div style="color: #64748B; margin-top: 2px;">${m.detail}</div>` : ''}
          </div>
        `);
      });
    });

    return () => {
      isMounted = false;
    };
  }, [markers, routes]);

  return (
    <div className={`w-full ${heightClass} rounded-2xl overflow-hidden border border-slate-200 relative`}>
      <div ref={containerRef} className="w-full h-full" />
    </div>
  );
}
