"use client";

import { TrafficIncident } from "@/types/api";

const getIncidentIcon = (type: string): string => {
  const icons: Record<string, string> = {
    ACCIDENT: '🚗',
    CONSTRUCTION: '🚧',
    ROAD_CLOSED: '🚫',
    CONGESTION: '🚦',
    WEATHER: '🌧️',
    BROKEN_DOWN_VEHICLE: '⚠️',
    OTHER: '⚠️'
  };
  return icons[type] || '⚠️';
};

const getImpactColorClass = (impact: string): string => {
  const colors: Record<string, string> = {
    LOW: 'text-green-600 bg-green-50',
    MEDIUM: 'text-yellow-600 bg-yellow-50',
    HIGH: 'text-orange-600 bg-orange-50',
    CRITICAL: 'text-red-600 bg-red-50'
  };
  return colors[impact] || 'text-gray-600 bg-gray-50';
};

interface IncidentsListProps {
  incidents: TrafficIncident[];
  onIncidentClick: (incident: TrafficIncident) => void;
}

export function IncidentsList({ incidents, onIncidentClick }: IncidentsListProps) {
  if (!incidents || incidents.length === 0) {
    return (
      <div className="bg-white rounded-lg border border-gray-200 p-4">
        <h3 className="text-lg font-semibold text-gray-900 mb-2">Traffic Incidents</h3>
        <p className="text-sm text-gray-600">No incidents in this area</p>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-4">
      <h3 className="text-lg font-semibold text-gray-900 mb-3">
        Traffic Incidents ({incidents.length})
      </h3>
      <div className="space-y-2 max-h-96 overflow-y-auto">
        {incidents.map((incident) => (
          <button
            key={incident.id}
            onClick={() => onIncidentClick(incident)}
            className="w-full text-left p-3 rounded-lg border border-gray-200 hover:border-blue-500 hover:bg-blue-50 transition-colors"
          >
            <div className="flex items-start gap-2">
              <span className="text-2xl">{getIncidentIcon(incident.type)}</span>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-sm font-semibold text-gray-900">
                    {incident.type.replace(/_/g, ' ')}
                  </span>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${getImpactColorClass(incident.impact)}`}>
                    {incident.impact}
                  </span>
                </div>
                <p className="text-xs text-gray-700 line-clamp-2 mb-1">
                  {incident.description}
                </p>
                <p className="text-xs text-gray-500">
                  📍 {incident.location.description}
                </p>
              </div>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
