"use client";

import { Hotspot } from "@/types/api";
import { SEVERITY_COLORS } from "@/lib/constants";

interface HotspotListProps {
  hotspots: Hotspot[];
  onHotspotClick?: (hotspot: Hotspot) => void;
}

export function HotspotList({ hotspots, onHotspotClick }: HotspotListProps) {
  if (hotspots.length === 0) {
    return (
      <div className="bg-white rounded-lg border border-gray-200 p-4">
        <h3 className="text-lg font-bold text-gray-900 mb-4">Accident Hotspots</h3>
        <p className="text-sm text-gray-700">No hotspots found</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-4">
      <h3 className="text-lg font-bold text-gray-900 mb-4">Accident Hotspots</h3>
      <div className="space-y-2 max-h-96 overflow-y-auto">
        {hotspots.map((hotspot, index) => (
          <button
            key={index}
            onClick={() => onHotspotClick?.(hotspot)}
            className="w-full text-left p-3 rounded-lg border border-gray-200 hover:border-gray-300 hover:bg-gray-50 transition-colors"
          >
            <div className="flex items-center justify-between mb-2">
              <span
                className="px-2 py-1 rounded text-xs font-medium text-white"
                style={{ backgroundColor: SEVERITY_COLORS[hotspot.severity] }}
              >
                {hotspot.severity}
              </span>
              <span className="text-sm font-semibold text-gray-900">{hotspot.count} incidents</span>
            </div>
            <div className="text-xs text-gray-600">
              <p>Lat: {hotspot.latitude.toFixed(4)}, Lng: {hotspot.longitude.toFixed(4)}</p>
              <p className="mt-1">Last updated: {new Date(hotspot.last_updated).toLocaleString()}</p>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
