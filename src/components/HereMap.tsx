"use client";

import { useEffect, useRef } from "react";
import L from "leaflet";
import { MapContainer, TileLayer, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { Hotspot, TrafficIncident, TrafficFlowSegment } from "@/types/api";
import { SEVERITY_COLORS } from "@/lib/constants";

const getIncidentIcon = (type: string): string => {
  const icons: Record<string, string> = {
    ACCIDENT: '🚗',
    CONSTRUCTION: '🚧',
    ROAD_CLOSED: '🚫',
    CONGESTION: '🚦',
    WEATHER: '��️',
    BROKEN_DOWN_VEHICLE: '⚠️',
    OTHER: '⚠️'
  };
  return icons[type] || '⚠️';
};

const getImpactColor = (impact: string): string => {
  const colors: Record<string, string> = {
    LOW: '#22c55e',
    MEDIUM: '#f59e0b',
    HIGH: '#f97316',
    CRITICAL: '#dc2626'
  };
  return colors[impact] || '#6b7280';
};

const getJamFactorColor = (jamFactor: number): string => {
  if (jamFactor <= 2) return '#22c55e';
  if (jamFactor <= 5) return '#eab308';
  if (jamFactor <= 8) return '#f97316';
  return '#dc2626';
};

interface HereMapProps {
  center: [number, number];
  zoom: number;
  hotspots: Hotspot[];
  incidents: TrafficIncident[];
  flowSegments: TrafficFlowSegment[];
  showHotspots: boolean;
  showIncidents: boolean;
  showTrafficFlow: boolean;
  onLocationSelect?: (lat: number, lng: number) => void;
  onIncidentClick?: (incident: TrafficIncident) => void;
}

function MapClickHandler({ onLocationSelect }: { onLocationSelect?: (lat: number, lng: number) => void }) {
  const map = useMap();

  useEffect(() => {
    if (!onLocationSelect) return;

    const handleClick = (e: L.LeafletMouseEvent) => {
      onLocationSelect(e.latlng.lat, e.latlng.lng);
    };

    map.on("click", handleClick);
    return () => {
      map.off("click", handleClick);
    };
  }, [map, onLocationSelect]);

  return null;
}

function HotspotMarkers({ hotspots, show }: { hotspots: Hotspot[]; show: boolean }) {
  const map = useMap();
  const layerRef = useRef<L.LayerGroup | null>(null);

  useEffect(() => {
    if (layerRef.current) {
      layerRef.current.removeFrom(map);
      layerRef.current = null;
    }

    if (!show || !hotspots || hotspots.length === 0) {
      return;
    }

    const markers = hotspots.map((hotspot) => {
      const color = SEVERITY_COLORS[hotspot.severity];
      
      const marker = L.circleMarker([hotspot.latitude, hotspot.longitude], {
        radius: 10,
        fillColor: color,
        color: "#fff",
        weight: 3,
        opacity: 1,
        fillOpacity: 0.9,
      });

      const popupContent = `
        <div class="p-2 min-w-[200px]">
          <div class="font-semibold text-gray-900 mb-1">🎯 ${hotspot.severity} Risk Hotspot</div>
          <div class="text-sm text-gray-700">Incidents: ${hotspot.count}</div>
          <div class="text-xs text-gray-600 mt-1">${new Date(hotspot.last_updated).toLocaleString()}</div>
        </div>
      `;
      marker.bindPopup(popupContent);

      return marker;
    });

    layerRef.current = L.layerGroup(markers);
    layerRef.current.addTo(map);

    return () => {
      if (layerRef.current) {
        layerRef.current.removeFrom(map);
      }
    };
  }, [hotspots, show, map]);

  return null;
}

function TrafficIncidentMarkers({ incidents, show, onIncidentClick }: { 
  incidents: TrafficIncident[]; 
  show: boolean; 
  onIncidentClick?: (incident: TrafficIncident) => void 
}) {
  const map = useMap();
  const layerRef = useRef<L.LayerGroup | null>(null);

  useEffect(() => {
    if (layerRef.current) {
      layerRef.current.removeFrom(map);
      layerRef.current = null;
    }

    if (!show || !incidents || incidents.length === 0) {
      return;
    }

    const markers = incidents.map((incident) => {
      const color = getImpactColor(incident.impact);
      const icon = getIncidentIcon(incident.type);
      
      const divIcon = L.divIcon({
        html: `<div style="background-color: ${color}; color: white; border-radius: 50%; width: 32px; height: 32px; display: flex; align-items: center; justify-content: center; font-size: 16px; border: 3px solid white; box-shadow: 0 2px 4px rgba(0,0,0,0.3);">${icon}</div>`,
        className: '',
        iconSize: [32, 32],
        iconAnchor: [16, 16]
      });

      const marker = L.marker([incident.location.latitude, incident.location.longitude], {
        icon: divIcon
      });

      const popupContent = `
        <div class="p-3 min-w-[250px]">
          <div class="flex items-center gap-2 mb-2">
            <span style="font-size: 24px">${icon}</span>
            <div>
              <div class="font-bold text-gray-900">${incident.type.replace(/_/g, ' ')}</div>
              <div class="text-xs" style="color: ${color}; font-weight: 600;">${incident.impact} Impact</div>
            </div>
          </div>
          <div class="text-sm text-gray-700 mb-2">${incident.description}</div>
          <div class="text-xs text-gray-600 mb-1">📍 ${incident.location.description}</div>
          <div class="text-xs text-gray-500">Updated: ${new Date(incident.last_updated).toLocaleString()}</div>
        </div>
      `;
      marker.bindPopup(popupContent);

      if (onIncidentClick) {
        marker.on('click', () => onIncidentClick(incident));
      }

      return marker;
    });

    layerRef.current = L.layerGroup(markers);
    layerRef.current.addTo(map);

    return () => {
      if (layerRef.current) {
        layerRef.current.removeFrom(map);
      }
    };
  }, [incidents, show, onIncidentClick, map]);

  return null;
}

function TrafficFlowLines({ segments, show }: { segments: TrafficFlowSegment[]; show: boolean }) {
  const map = useMap();
  const layerRef = useRef<L.LayerGroup | null>(null);

  useEffect(() => {
    if (layerRef.current) {
      layerRef.current.removeFrom(map);
      layerRef.current = null;
    }

    if (!show || !segments || segments.length === 0) {
      return;
    }

    const lines = segments.map((segment) => {
      const color = getJamFactorColor(segment.jam_factor);
      const speedKmh = (segment.current_speed * 3.6).toFixed(1);
      const freeFlowKmh = (segment.free_flow_speed * 3.6).toFixed(1);
      
      const points = segment.shape.map(p => [p.lat, p.lng] as [number, number]);
      
      const polyline = L.polyline(points, {
        color,
        weight: 6,
        opacity: 0.8
      });

      const popupContent = `
        <div class="p-2 min-w-[200px]">
          <div class="font-semibold text-gray-900 mb-1">Traffic Flow</div>
          <div class="text-sm space-y-1">
            <div>🚗 Speed: <span class="font-medium">${speedKmh} km/h</span></div>
            <div>⚡ Free Flow: <span class="font-medium">${freeFlowKmh} km/h</span></div>
            <div>📊 Jam Factor: <span class="font-medium" style="color: ${color}">${segment.jam_factor.toFixed(1)}/10</span></div>
            <div>✓ Confidence: <span class="font-medium">${(segment.confidence * 100).toFixed(0)}%</span></div>
          </div>
        </div>
      `;
      polyline.bindPopup(popupContent);

      return polyline;
    });

    layerRef.current = L.layerGroup(lines);
    layerRef.current.addTo(map);

    return () => {
      if (layerRef.current) {
        layerRef.current.removeFrom(map);
      }
    };
  }, [segments, show, map]);

  return null;
}

export function HereMap({ 
  center, 
  zoom, 
  hotspots, 
  incidents,
  flowSegments,
  showHotspots,
  showIncidents,
  showTrafficFlow,
  onLocationSelect,
  onIncidentClick
}: HereMapProps) {
  const apiKey = process.env.NEXT_PUBLIC_HERE_API_KEY;

  if (!apiKey || apiKey === "your_here_api_key") {
    return (
      <div className="w-full h-full flex items-center justify-center bg-gray-100">
        <div className="text-center">
          <p className="text-lg font-semibold mb-2 text-gray-900">Map Unavailable</p>
          <p className="text-sm text-gray-700">HERE API key not configured</p>
        </div>
      </div>
    );
  }

  return (
    <MapContainer
      center={center}
      zoom={zoom}
      style={{ width: "100%", height: "100%" }}
      zoomControl={true}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.here.com">HERE</a>'
        url={`https://maps.hereapi.com/v3/base/mc/{z}/{x}/{y}/png8?apiKey=${apiKey}&style=explore.day&lang=en`}
      />
      <HotspotMarkers hotspots={hotspots} show={showHotspots} />
      <TrafficIncidentMarkers incidents={incidents} show={showIncidents} onIncidentClick={onIncidentClick} />
      <TrafficFlowLines segments={flowSegments} show={showTrafficFlow} />
      <MapClickHandler onLocationSelect={onLocationSelect} />
    </MapContainer>
  );
}
