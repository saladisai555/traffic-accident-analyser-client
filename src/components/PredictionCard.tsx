"use client";

import { PredictResponse } from "@/types/api";
import { SEVERITY_COLORS } from "@/lib/constants";

interface PredictionCardProps {
  prediction: PredictResponse;
}

export function PredictionCard({ prediction }: PredictionCardProps) {
  const severityColor = SEVERITY_COLORS[prediction.severity];

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-4 space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-bold text-gray-900">Prediction Result</h3>
        <span
          className="px-3 py-1 rounded-full text-sm text-gray-700 text-white"
          style={{ backgroundColor: severityColor }}
        >
          {prediction.severity} Risk
        </span>
      </div>

      <div>
        <p className="text-sm font-semibold text-gray-900 mb-2">Probability Distribution</p>
        <div className="space-y-2">
          {Object.entries(prediction.probabilities).map(([severity, probability]) => (
            <div key={severity}>
              <div className="flex justify-between text-sm text-gray-700 mb-1">
                <span>{severity}</span>
                <span className="text-gray-700">{(probability * 100).toFixed(1)}%</span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="h-2 rounded-full transition-all"
                  style={{
                    width: `${probability * 100}%`,
                    backgroundColor: SEVERITY_COLORS[severity as keyof typeof SEVERITY_COLORS],
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      </div>

        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <p className="font-bold text-gray-700">Confidence</p>
            <p className="text-gray-700">{(prediction.confidence * 100).toFixed(1)}%</p>
          </div>
          <div>
            <p className="font-bold text-gray-700">Timestamp</p>
            <p className="text-gray-700">{new Date(prediction.timestamp).toLocaleTimeString()}</p>
          </div>
        </div>      <div className="border-t pt-4 space-y-3">
        <div>
          <p className="text-sm font-semibold text-gray-900 mb-2">Weather Conditions</p>
          <div className="grid grid-cols-2 gap-2 text-sm">
            <div>
              <p className="font-bold text-gray-700">Condition</p>
              <p className="text-gray-700">{prediction.weather.weather_main}</p>
            </div>
            <div>
              <p className="font-bold text-gray-700">Temperature</p>
              <p className="text-gray-700">{prediction.weather.temp}°C</p>
            </div>
            <div>
              <p className="font-bold text-gray-700">Humidity</p>
              <p className="text-gray-700">{prediction.weather.humidity}%</p>
            </div>
            <div>
              <p className="font-bold text-gray-700">Wind Speed</p>
              <p className="text-gray-700">{prediction.weather.wind_speed} m/s</p>
            </div>
          </div>
        </div>

        <div>
          <p className="text-sm font-semibold text-gray-900 mb-2">Traffic Conditions</p>
          <div className="grid grid-cols-2 gap-2 text-sm">
            <div>
              <p className="font-bold text-gray-700">Density</p>
              <p className="text-gray-700">
                {prediction.traffic.traffic_density === 0 ? "Low" : prediction.traffic.traffic_density === 1 ? "Medium" : "High"}
              </p>
            </div>
            <div>
              <p className="font-bold text-gray-700">Current Speed</p>
              <p className="text-gray-700">{prediction.traffic.current_speed} km/h</p>
            </div>
            <div>
              <p className="font-bold text-gray-700">Jam Factor</p>
              <p className="text-gray-700">{prediction.traffic.jam_factor.toFixed(1)}</p>
            </div>
            <div>
              <p className="font-bold text-gray-700">Nearby Accidents</p>
              <p className="text-gray-700">{prediction.traffic.nearby_accidents}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
