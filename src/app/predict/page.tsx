"use client";

import { useState } from "react";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { PredictForm } from "@/components/PredictForm";
import { PredictionCard } from "@/components/PredictionCard";
import { PredictResponse } from "@/types/api";
import api from "@/lib/api";
import { getCurrentLocation } from "@/utils/geolocation";

export default function PredictPage() {
  const [prediction, setPrediction] = useState<PredictResponse | null>(null);
  const [isGettingLocation, setIsGettingLocation] = useState(false);
  const [locationError, setLocationError] = useState("");
  const [initialLocation, setInitialLocation] = useState<{ latitude: number; longitude: number } | undefined>();
  const [isSendingAlert, setIsSendingAlert] = useState(false);
  const [alertMessage, setAlertMessage] = useState("");

  const getLocation = async () => {
    setIsGettingLocation(true);
    setLocationError("");

    const result = await getCurrentLocation();

    if (result.success && result.data) {
      setInitialLocation(result.data);
    } else {
      setLocationError(result.error || "Unable to retrieve your location");
    }

    setIsGettingLocation(false);
  };

  const handlePredictionSuccess = (result: PredictResponse) => {
    setPrediction(result);
  };

  const handleSendAlert = async () => {
    if (!prediction) return;

    setIsSendingAlert(true);
    setAlertMessage("");

    try {
      await api.post("/api/v1/alerts/send", {
        severity: prediction.severity,
        location: prediction.location,
        timestamp: prediction.timestamp,
      });
      setAlertMessage("Alert sent successfully!");
    } catch (err: any) {
      setAlertMessage(err.response?.data?.detail || "Failed to send alert. Feature may not be implemented yet.");
    } finally {
      setIsSendingAlert(false);
    }
  };

  return (
    <ProtectedRoute>
      <div className="min-h-[calc(100vh-4rem)] bg-gray-50 py-8">
        <div className="max-w-4xl mx-auto px-4 space-y-6">
          <div className="bg-white rounded-lg border border-gray-200 p-6">
            <h1 className="text-2xl font-bold text-gray-900 mb-2">Manual Accident Prediction</h1>
            <p className="text-sm text-gray-700 mb-4">
              Enter location and vehicle details to predict accident severity based on real-time weather and traffic conditions.
            </p>
            
            {/* <button
              onClick={getLocation}
              disabled={isGettingLocation}
              className="mb-4 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed text-sm"
            >
              {isGettingLocation ? "Getting Location..." : "Use Current Location"}
            </button> */}

            {locationError && (
              <div className="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded text-sm">
                {locationError}
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <h2 className="text-lg font-bold text-gray-900 mb-4">Prediction Form</h2>
              <PredictForm
                initialLocation={initialLocation}
                onSuccess={handlePredictionSuccess}
              />
            </div>

            <div className="space-y-6">
              {prediction && (
                <>
                  <PredictionCard prediction={prediction} />
                  
                  <div className="bg-white rounded-lg border border-gray-200 p-6">
                    <h3 className="text-lg font-bold text-gray-900 mb-4">Send Alert</h3>
                    <p className="text-sm text-gray-700 mb-4">
                      Notify emergency services or relevant authorities about this high-risk prediction.
                    </p>
                    <button
                      onClick={handleSendAlert}
                      disabled={isSendingAlert}
                      className="w-full bg-orange-600 text-white py-2 px-4 rounded-lg hover:bg-orange-700 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {isSendingAlert ? "Sending..." : "Send Alert Email"}
                    </button>
                    {alertMessage && (
                      <div className={`mt-4 px-4 py-3 rounded text-sm ${
                        alertMessage.includes("success") 
                          ? "bg-green-50 border border-green-200 text-green-700"
                          : "bg-yellow-50 border border-yellow-200 text-yellow-700"
                      }`}>
                        {alertMessage}
                      </div>
                    )}
                  </div>
                </>
              )}

              {!prediction && (
                <div className="bg-white rounded-lg border border-gray-200 p-6">
                  <p className="text-sm text-gray-700 text-center">
                    Fill out the form and submit to see prediction results
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </ProtectedRoute>
  );
}
