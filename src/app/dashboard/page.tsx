"use client";

import { useState, useEffect, useMemo } from "react";
import dynamic from "next/dynamic";
import { useQuery } from "@tanstack/react-query";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { IncidentsList } from "@/components/IncidentsList";
import { PredictForm } from "@/components/PredictForm";
import { PredictionCard } from "@/components/PredictionCard";
import { useAuth } from "@/contexts/AuthContext";
import api from "@/lib/api";
import { 
  PredictResponse, 
  TrafficIncidentsResponse, 
  TrafficFlowResponse,
  TrafficIncident
} from "@/types/api";
import { VISAKHAPATNAM_CENTER, DEFAULT_ZOOM } from "@/lib/constants";

const HereMap = dynamic(() => import("@/components/HereMap").then((mod) => ({ default: mod.HereMap })), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full flex items-center justify-center bg-gray-100">
      <p className="text-gray-700">Loading map...</p>
    </div>
  ),
});

const REFETCH_INTERVAL = 30000;
const INCIDENTS_RADIUS = 5000;
const FLOW_RADIUS = 2000;

export default function DashboardPage() {
  const { user } = useAuth();
  const [mapCenter, setMapCenter] = useState<[number, number]>([VISAKHAPATNAM_CENTER.lat, VISAKHAPATNAM_CENTER.lng]);
  const [selectedLocation, setSelectedLocation] = useState<{ latitude: number; longitude: number } | null>(null);
  const [prediction, setPrediction] = useState<PredictResponse | null>(null);
  const [showForm, setShowForm] = useState(false);
  
  const [showIncidents, setShowIncidents] = useState(true);
  const [showTrafficFlow, setShowTrafficFlow] = useState(true);

  const { data: incidentsData } = useQuery({
    queryKey: ["incidents", mapCenter[0], mapCenter[1]],
    queryFn: async () => {
      try {
        const url = `/dashboard/hotspots?latitude=${mapCenter[0]}&longitude=${mapCenter[1]}&radius=${INCIDENTS_RADIUS}`;
        const response = await api.get<TrafficIncidentsResponse>(url);
        return response.data;
      } catch (err) {
        console.error('Error fetching incidents:', err);
        return { incidents: [], total_incidents: 0, search_radius: INCIDENTS_RADIUS, center: { latitude: mapCenter[0], longitude: mapCenter[1] } } as TrafficIncidentsResponse;
      }
    },
    refetchInterval: REFETCH_INTERVAL,
    enabled: showIncidents,
  });

  const { data: flowData } = useQuery({
    queryKey: ["trafficFlow", mapCenter[0], mapCenter[1]],
    queryFn: async () => {
      try {
        const url = `/dashboard/traffic-flow?latitude=${mapCenter[0]}&longitude=${mapCenter[1]}&radius=${FLOW_RADIUS}`;
        const response = await api.get<TrafficFlowResponse>(url);
        return response.data;
      } catch (err) {
        console.error('Error fetching traffic flow:', err);
        return { flow_segments: [], total_segments: 0, search_radius: FLOW_RADIUS, center: { latitude: mapCenter[0], longitude: mapCenter[1] } } as TrafficFlowResponse;
      }
    },
    refetchInterval: REFETCH_INTERVAL,
    enabled: showTrafficFlow,
  });

  useEffect(() => {
    if (user && user.latitude && user.longitude) {
      setMapCenter([user.latitude, user.longitude]);
    }
  }, [user]);

  const handleLocationSelect = (lat: number, lng: number) => {
    setSelectedLocation({ latitude: lat, longitude: lng });
    setShowForm(true);
    setPrediction(null);
  };

  const handleIncidentClick = (incident: TrafficIncident) => {
    setMapCenter([incident.location.latitude, incident.location.longitude]);
    setSelectedLocation({ latitude: incident.location.latitude, longitude: incident.location.longitude });
  };

  const handlePredictionSuccess = (result: PredictResponse) => {
    setPrediction(result);
    setShowForm(false);
  };

  const incidents = useMemo(() => incidentsData?.incidents || [], [incidentsData]);
  const flowSegments = useMemo(() => flowData?.flow_segments || [], [flowData]);

  return (
    <ProtectedRoute>
      <div className="h-[calc(100vh-4rem)] flex">
        <div className="flex-1 relative">
          <HereMap
            center={mapCenter}
            zoom={DEFAULT_ZOOM}
            hotspots={[]}
            incidents={incidents}
            flowSegments={flowSegments}
            showHotspots={false}
            showIncidents={showIncidents}
            showTrafficFlow={showTrafficFlow}
            onLocationSelect={handleLocationSelect}
            onIncidentClick={handleIncidentClick}
          />
          
          <div className="absolute top-4 right-4 bg-white rounded-lg shadow-lg p-3 space-y-2">
            <div className="text-sm font-semibold text-gray-900 mb-2">Map Layers</div>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={showIncidents}
                onChange={(e) => setShowIncidents(e.target.checked)}
                className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
              />
              <span className="text-sm text-gray-700">🚗 Incidents</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={showTrafficFlow}
                onChange={(e) => setShowTrafficFlow(e.target.checked)}
                className="w-4 h-4 text-blue-600 rounded focus:ring-blue-500"
              />
              <span className="text-sm text-gray-700">🚦 Traffic Flow</span>
            </label>
          </div>
        </div>

        <div className="w-96 bg-gray-50 border-l border-gray-200 overflow-y-auto">
          <div className="p-4 space-y-4">
            <div className="bg-white rounded-lg border border-gray-200 p-4">
              <h2 className="text-xl font-bold text-gray-900 mb-2">Real-Time Traffic Dashboard</h2>
              <p className="text-sm text-gray-700">Live updates every 30 seconds</p>
              <div className="mt-3 flex gap-4 text-xs text-gray-600">
                <div>🚗 {incidents.length} incidents</div>
                <div>🚦 {flowSegments.length} segments</div>
              </div>
            </div>

            {selectedLocation && (
              <div className="bg-white rounded-lg border border-gray-200 p-4">
                <h3 className="text-sm font-semibold text-gray-900 mb-2">Selected Location</h3>
                <p className="text-xs text-gray-700">
                  Lat: {selectedLocation.latitude.toFixed(4)}
                  <br />
                  Lng: {selectedLocation.longitude.toFixed(4)}
                </p>
                <button
                  onClick={() => setShowForm(!showForm)}
                  className="mt-2 text-sm text-blue-600 hover:text-blue-700 font-medium"
                >
                  {showForm ? "Hide Prediction Form" : "Predict Accident Risk"}
                </button>
              </div>
            )}

            {showForm && selectedLocation && (
              <PredictForm
                initialLocation={selectedLocation}
                onSuccess={handlePredictionSuccess}
              />
            )}

            {prediction && <PredictionCard prediction={prediction} />}

            {showIncidents && incidents.length > 0 && (
              <IncidentsList incidents={incidents} onIncidentClick={handleIncidentClick} />
            )}
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
}
