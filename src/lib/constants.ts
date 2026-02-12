export const VISAKHAPATNAM_CENTER = {
  lat: 17.6868,
  lng: 83.2185,
} as const;

export const DEFAULT_ZOOM = 13;

export const ROAD_TYPES = ["Highway", "City Road", "Rural Road", "Mountain Road"] as const;
export const VEHICLE_TYPES = ["Car", "Truck", "Bus", "Motorcycle"] as const;

export const SEVERITY_COLORS = {
  Low: "#22c55e",
  Medium: "#f59e0b",
  High: "#ef4444",
} as const;

export const FORM_DEFAULTS = {
  road_type: "City Road" as const,
  speed_limit: 50,
  number_of_vehicles: 2,
  driver_alcohol: 0 as const,
  vehicle_type: "Car" as const,
  driver_age: 30,
  driver_experience: 5,
};

export const VALIDATION = {
  driver_age: { min: 18, max: 70 },
  driver_experience: { min: 0, max: 50 },
  speed_limit: { min: 0, max: 200 },
  number_of_vehicles: { min: 1, max: 5 },
  latitude: { min: -90, max: 90 },
  longitude: { min: -180, max: 180 },
};
