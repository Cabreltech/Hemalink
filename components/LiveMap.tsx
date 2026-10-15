"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import Map, { Marker, Source, Layer, Popup, NavigationControl, MapRef } from "react-map-gl/mapbox";
import { MAP_DEFAULTS, MARKER_COLORS, REFRESH_INTERVAL_MS } from "@/lib/map";
import { Building2, Bike, Droplet, MapPin } from "lucide-react";

interface LiveData {
  hospitals: Array<{
    id: string;
    name: string;
    city: string;
    latitude: number;
    longitude: number;
  }>;
  riders: Array<{
    id: string;
    fullName: string;
    status: string;
    latitude: number | null;
    longitude: number | null;
    lastSeenAt: string | null;
    bike: { code: string; coldBoxId: string } | null;
  }>;
  activeRequests: Array<{
    id: string;
    requestCode: string;
    status: string;
    hospital: { id: string; name: string; latitude: number | null; longitude: number | null };
    sourceHospital: { id: string; name: string; latitude: number | null; longitude: number | null } | null;
    assignedRider: {
      id: string;
      fullName: string;
      status: string;
      latitude: number | null;
      longitude: number | null;
      bike: { code: string; coldBoxId: string } | null;
    } | null;
  }>;
  refreshedAt: string;
}

interface Props {
  /** Which map mode — controls what markers and routes are shown */
  mode: "HOSPITAL" | "RIDER" | "ADMIN";
  /** Optional highlighted request (rider route page passes this) */
  highlightRequestId?: string;
  focusOnMe?: boolean;
}

export default function LiveMap({ mode, highlightRequestId, focusOnMe }: Props) {
  const mapRef = useRef<MapRef | null>(null);
  const [data, setData] = useState<LiveData | null>(null);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<{ type: string; payload: any } | null>(null);

  const fetchLive = useCallback(async () => {
    try {
      const res = await fetch("/api/map/live");
      const json = await res.json();
      setData(json);

      if (focusOnMe && json.riders?.[0]?.latitude && json.riders?.[0]?.longitude) {
        mapRef.current?.flyTo({
          center: [json.riders[0].longitude, json.riders[0].latitude],
          zoom: 14,
          duration: 1200,
        });
      }
    } catch {
      // silent — keep last known state
    } finally {
      setLoading(false);
    }
  }, [focusOnMe]);

  useEffect(() => {
    fetchLive();
    const id = setInterval(fetchLive, REFRESH_INTERVAL_MS);
    return () => clearInterval(id);
  }, [fetchLive]);

  if (!process.env.NEXT_PUBLIC_MAPBOX_TOKEN) {
    return (
      <div className="rounded-3xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-800">
        Mapbox token missing. Add <code>NEXT_PUBLIC_MAPBOX_TOKEN</code> to your <code>.env</code>.
      </div>
    );
  }

  if (loading || !data) {
    return (
      <div className="flex h-96 items-center justify-center rounded-3xl border border-gray-100 bg-white shadow-sm">
        <p className="text-sm text-gray-500">Loading map…</p>
      </div>
    );
  }

  // Build route lines for active requests with both pickup and dropoff
  const routes = data.activeRequests
    .filter((r) => {
      const pickup = r.sourceHospital ?? r.hospital;
      const dropoff = r.hospital;
      return (
        pickup.latitude != null &&
        pickup.longitude != null &&
        dropoff.latitude != null &&
        dropoff.longitude != null
      );
    })
    .map((r) => {
      const pickup = r.sourceHospital ?? r.hospital;
      return {
        type: "Feature" as const,
        properties: { id: r.id, code: r.requestCode, status: r.status },
        geometry: {
          type: "LineString" as const,
          coordinates: [
            [pickup.longitude!, pickup.latitude!],
            [r.hospital.longitude!, r.hospital.latitude!],
          ],
        },
      };
    });

  const routeGeoJSON = {
    type: "FeatureCollection" as const,
    features: routes,
  };

  const myRider = mode === "RIDER" ? data.riders[0] : null;
  const initialCenter =
    focusOnMe && myRider?.latitude != null && myRider?.longitude != null
      ? { lat: myRider.latitude, lng: myRider.longitude }
      : MAP_DEFAULTS.center;

  return (
    <div className="relative h-[600px] w-full overflow-hidden rounded-3xl border border-gray-100 shadow-sm">
      <Map
        ref={mapRef}
        initialViewState={{
          longitude: initialCenter.lng,
          latitude: initialCenter.lat,
          zoom: focusOnMe ? 15 : MAP_DEFAULTS.zoom,
        }}
        mapStyle={MAP_DEFAULTS.style}
        mapboxAccessToken={process.env.NEXT_PUBLIC_MAPBOX_TOKEN}
      >
        <NavigationControl position="top-right" />

        {/* Route lines */}
        <Source id="routes" type="geojson" data={routeGeoJSON}>
          <Layer
            id="routes-line"
            type="line"
            paint={{
              "line-color": "#8b5cf6",
              "line-width": 3,
              "line-dasharray": [2, 2],
              "line-opacity": 0.7,
            }}
          />
        </Source>

        {/* Hospitals */}
        {(mode === "ADMIN" || mode === "HOSPITAL") &&
          data.hospitals.map((h) => (
            <Marker
              key={h.id}
              longitude={h.longitude}
              latitude={h.latitude}
              anchor="bottom"
              onClick={(e) => {
                e.originalEvent.stopPropagation();
                setSelected({ type: "hospital", payload: h });
              }}
            >
              <div
                className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full border-2 border-white shadow-md"
                style={{ backgroundColor: MARKER_COLORS.hospital }}
              >
                <Building2 size={14} className="text-white" />
              </div>
            </Marker>
          ))}

        {/* Riders */}
        {data.riders.map((r) => {
          if (r.latitude == null || r.longitude == null) return null;

          const color =
            r.status === "AVAILABLE"
              ? MARKER_COLORS.riderAvailable
              : r.status === "ON_RIDE"
              ? MARKER_COLORS.riderOnRide
              : MARKER_COLORS.riderOffline;

          const isStale =
            r.lastSeenAt &&
            Date.now() - new Date(r.lastSeenAt).getTime() > 60000;

          return (
            <Marker
              key={r.id}
              longitude={r.longitude}
              latitude={r.latitude}
              anchor="center"
              onClick={(e) => {
                e.originalEvent.stopPropagation();
                setSelected({ type: "rider", payload: { ...r, isStale } });
              }}
            >
              <div
                className={`relative flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border-2 border-white shadow-lg ${
                  isStale ? "opacity-60" : ""
                }`}
                style={{ backgroundColor: color }}
              >
                <Bike size={15} className="text-white" />
                {r.status === "ON_RIDE" && (
                  <span className="absolute -right-1 -top-1 h-3 w-3 animate-pulse rounded-full bg-purple-300 ring-2 ring-white" />
                )}
              </div>
            </Marker>
          );
        })}

        {/* Request pickup/dropoff markers (ADMIN only) */}
        {mode === "ADMIN" &&
          data.activeRequests.map((r) => {
            const pickup = r.sourceHospital ?? r.hospital;
            if (pickup.latitude == null || pickup.longitude == null) return null;
            return (
              <Marker
                key={`pickup-${r.id}`}
                longitude={pickup.longitude}
                latitude={pickup.latitude}
                anchor="top"
              >
                <div
                  className="flex h-6 w-6 items-center justify-center rounded-full border-2 border-white shadow-md"
                  style={{ backgroundColor: MARKER_COLORS.requestPickup }}
                >
                  <Droplet size={11} className="text-white" />
                </div>
              </Marker>
            );
          })}

        {/* Popup */}
        {selected && (
          <Popup
            longitude={
              selected.type === "hospital"
                ? selected.payload.longitude
                : selected.payload.longitude
            }
            latitude={
              selected.type === "hospital"
                ? selected.payload.latitude
                : selected.payload.latitude
            }
            anchor="top"
            onClose={() => setSelected(null)}
            closeOnClick={false}
            className="rounded-2xl"
          >
            {selected.type === "hospital" && (
              <div className="p-1">
                <div className="text-sm font-semibold text-gray-900">
                  {selected.payload.name}
                </div>
                <div className="text-xs text-gray-500">{selected.payload.city}</div>
              </div>
            )}
            {selected.type === "rider" && (
              <div className="p-1">
                <div className="text-sm font-semibold text-gray-900">
                  {selected.payload.fullName}
                </div>
                <div className="mt-1 flex items-center gap-2 text-xs text-gray-500">
                  <Bike size={11} />
                  {selected.payload.bike?.code ?? "No bike"}
                </div>
                {selected.payload.bike?.coldBoxId && (
                  <div className="text-xs text-gray-400">
                    Cold box: {selected.payload.bike.coldBoxId}
                  </div>
                )}
                <div
                  className={`mt-2 inline-block rounded-full px-2 py-0.5 text-xs font-medium ${
                    selected.payload.status === "AVAILABLE"
                      ? "bg-green-100 text-green-700"
                      : selected.payload.status === "ON_RIDE"
                      ? "bg-purple-100 text-purple-700"
                      : "bg-gray-100 text-gray-600"
                  }`}
                >
                  {selected.payload.status}
                </div>
                {selected.payload.isStale && (
                  <div className="mt-1 text-xs text-amber-600">
                    ⚠ Location stale
                  </div>
                )}
              </div>
            )}
          </Popup>
        )}
      </Map>

      {/* Legend */}
      <div className="absolute bottom-4 left-4 rounded-2xl border border-gray-100 bg-white/95 p-3 shadow-md backdrop-blur-sm">
        <div className="space-y-1.5 text-xs">
          <LegendRow color={MARKER_COLORS.hospital} label="Hospital" />
          <LegendRow color={MARKER_COLORS.riderAvailable} label="Rider (available)" />
          <LegendRow color={MARKER_COLORS.riderOnRide} label="Rider (on ride)" />
          {mode === "ADMIN" && (
            <LegendRow color={MARKER_COLORS.requestPickup} label="Active pickup" />
          )}
        </div>
      </div>

      {/* Last refreshed */}
      <div className="absolute right-4 top-4 rounded-full bg-white/95 px-3 py-1 text-xs text-gray-500 shadow-md">
        Live · updated {new Date(data.refreshedAt).toLocaleTimeString()}
      </div>
    </div>
  );
}

function LegendRow({ color, label }: { color: string; label: string }) {
  return (
    <div className="flex items-center gap-2">
      <span className="h-3 w-3 rounded-full" style={{ backgroundColor: color }} />
      <span className="text-gray-600">{label}</span>
    </div>
  );
}
