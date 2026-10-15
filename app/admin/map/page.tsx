import LiveMap from "@/components/map/LiveMap";
import RidersPanel from "@/components/map/RidersPanel";

export default function AdminMapPage() {
  return (
    <div className="mx-auto max-w-7xl">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900">Live Operations Map</h1>
        <p className="mt-2 text-gray-500">
          Every hospital, rider, and active request — in real time.
        </p>
      </div>
      <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
        <LiveMap mode="ADMIN" />
        <RidersPanel />
      </div>
    </div>
  );
}
