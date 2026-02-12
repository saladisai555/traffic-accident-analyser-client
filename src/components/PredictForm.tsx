"use client";

import { useState } from "react";
import { PredictInput, PredictResponse } from "@/types/api";
import { ROAD_TYPES, VEHICLE_TYPES, FORM_DEFAULTS, VALIDATION, VISAKHAPATNAM_CENTER } from "@/lib/constants";
import api from "@/lib/api";
import { getCurrentLocation } from "@/utils/geolocation";

interface PredictFormProps {
  initialLocation?: { latitude: number; longitude: number };
  onSuccess?: (result: PredictResponse) => void;
}

export function PredictForm({ initialLocation, onSuccess }: PredictFormProps) {
  const [formData, setFormData] = useState<PredictInput>({
    latitude: initialLocation?.latitude || 0,
    longitude: initialLocation?.longitude || 0,
    ...FORM_DEFAULTS,
  });
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [isLoadingLocation, setIsLoadingLocation] = useState(false);

  const handleGetCurrentLocation = async () => {
    setIsLoadingLocation(true);
    setError("");

    const result = await getCurrentLocation();

    if (result.success && result.data) {
      setFormData(prev => ({
        ...prev,
        latitude: result?.data?.latitude || VISAKHAPATNAM_CENTER.lat,
        longitude: result?.data?.longitude || VISAKHAPATNAM_CENTER.lng,
      }));
    } else {
      setError(result.error || "Unable to get current location");
    }

    setIsLoadingLocation(false);
  };

  const validateForm = (): string | null => {
    if (formData.latitude < VALIDATION.latitude.min || formData.latitude > VALIDATION.latitude.max) {
      return `Latitude must be between ${VALIDATION.latitude.min} and ${VALIDATION.latitude.max}`;
    }
    if (formData.longitude < VALIDATION.longitude.min || formData.longitude > VALIDATION.longitude.max) {
      return `Longitude must be between ${VALIDATION.longitude.min} and ${VALIDATION.longitude.max}`;
    }
    if (formData.speed_limit < VALIDATION.speed_limit.min || formData.speed_limit > VALIDATION.speed_limit.max) {
      return `Speed limit must be between ${VALIDATION.speed_limit.min} and ${VALIDATION.speed_limit.max} km/h`;
    }
    if (formData.number_of_vehicles < VALIDATION.number_of_vehicles.min || formData.number_of_vehicles > VALIDATION.number_of_vehicles.max) {
      return `Number of vehicles must be between ${VALIDATION.number_of_vehicles.min} and ${VALIDATION.number_of_vehicles.max}`;
    }
    if (formData.driver_age < VALIDATION.driver_age.min || formData.driver_age > VALIDATION.driver_age.max) {
      return `Driver age must be between ${VALIDATION.driver_age.min} and ${VALIDATION.driver_age.max}`;
    }
    if (formData.driver_experience < VALIDATION.driver_experience.min || formData.driver_experience > VALIDATION.driver_experience.max) {
      return `Driver experience must be between ${VALIDATION.driver_experience.min} and ${VALIDATION.driver_experience.max} years`;
    }
    return null;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    
    const validationError = validateForm();
    if (validationError) {
      setError(validationError);
      return;
    }

    setIsLoading(true);
    try {
      const response = await api.post<PredictResponse>("/predict/", formData);
      if (onSuccess) {
        onSuccess(response.data);
      }
    } catch (err: any) {
      setError(err.response?.data?.detail || "Prediction failed");
    } finally {
      setIsLoading(false);
    }
  };

  const updateField = <K extends keyof PredictInput>(field: K, value: PredictInput[K]) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded text-sm">
          {error}
        </div>
      )}

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-semibold text-gray-900 mb-1">Latitude</label>
          <input
            type="number"
            step="any"
            value={formData.latitude}
            onChange={(e) => updateField("latitude", parseFloat(e.target.value))}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-semibold text-gray-900 mb-1">Longitude</label>
          <input
            type="number"
            step="any"
            value={formData.longitude}
            onChange={(e) => updateField("longitude", parseFloat(e.target.value))}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900"
            required
          />
        </div>
      </div>

      <div className="flex justify-center">
        <button
          type="button"
          onClick={handleGetCurrentLocation}
          disabled={isLoadingLocation}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-blue-400 disabled:cursor-not-allowed text-sm font-medium flex items-center gap-2"
        >
          {isLoadingLocation ? (
            <>
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
              Getting Location...
            </>
          ) : (
            <>
              📍 Use Current Location
            </>
          )}
        </button>
      </div>

      <div>
        <label className="block text-sm font-semibold text-gray-900 mb-1">Road Type</label>
        <select
          value={formData.road_type}
          onChange={(e) => updateField("road_type", e.target.value as typeof ROAD_TYPES[number])}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900"
        >
          {ROAD_TYPES.map((type) => (
            <option key={type} value={type}>
              {type}
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-semibold text-gray-900 mb-1">Speed Limit (km/h)</label>
          <input
            type="number"
            value={formData.speed_limit}
            onChange={(e) => updateField("speed_limit", parseInt(e.target.value))}
            min={VALIDATION.speed_limit.min}
            max={VALIDATION.speed_limit.max}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-semibold text-gray-900 mb-1">Number of Vehicles</label>
          <input
            type="number"
            value={formData.number_of_vehicles}
            onChange={(e) => updateField("number_of_vehicles", parseInt(e.target.value))}
            min={VALIDATION.number_of_vehicles.min}
            max={VALIDATION.number_of_vehicles.max}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900"
            required
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-semibold text-gray-900 mb-1">Vehicle Type</label>
        <select
          value={formData.vehicle_type}
          onChange={(e) => updateField("vehicle_type", e.target.value as typeof VEHICLE_TYPES[number])}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900"
        >
          {VEHICLE_TYPES.map((type) => (
            <option key={type} value={type}>
              {type}
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-sm font-semibold text-gray-900 mb-1">Driver Age</label>
          <input
            type="number"
            value={formData.driver_age}
            onChange={(e) => updateField("driver_age", parseInt(e.target.value))}
            min={VALIDATION.driver_age.min}
            max={VALIDATION.driver_age.max}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900"
            required
          />
        </div>
        <div>
          <label className="block text-sm font-semibold text-gray-900 mb-1">Driver Experience (years)</label>
          <input
            type="number"
            value={formData.driver_experience}
            onChange={(e) => updateField("driver_experience", parseInt(e.target.value))}
            min={VALIDATION.driver_experience.min}
            max={VALIDATION.driver_experience.max}
            className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900"
            required
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-semibold text-gray-900 mb-1">Driver Alcohol</label>
        <select
          value={formData.driver_alcohol}
          onChange={(e) => updateField("driver_alcohol", parseInt(e.target.value) as 0 | 1)}
          className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 text-gray-900"
        >
          <option value={0}>No</option>
          <option value={1}>Yes</option>
        </select>
      </div>

      <button
        type="submit"
        disabled={isLoading}
        className="w-full bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {isLoading ? "Predicting..." : "Predict Accident Severity"}
      </button>
    </form>
  );
}
