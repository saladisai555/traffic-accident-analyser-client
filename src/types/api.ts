export interface AuthRegisterRequest {
  email: string;
  password: string;
  full_name: string;
  latitude: number;
  longitude: number;
}

export interface AuthRegisterResponse {
  message: string;
  email: string;
}

export interface AuthVerifyOtpRequest {
  email: string;
  otp: string;
}

export interface AuthVerifyOtpResponse {
  message: string;
  email: string;
}

export interface AuthLoginRequest {
  email: string;
  password: string;
}

export interface AuthLoginResponse {
  access_token: string;
  token_type: string;
  email: string;
}

export interface User {
  email: string;
  latitude: number;
  longitude: number;
  is_verified: boolean;
  created_at: string;
}

export interface WeatherData {
  temp: number;
  weather_main: string;
  rain_mm: number;
  humidity: number;
  wind_speed: number;
  feels_like: number;
  visibility: number;
  pressure: number;
  clouds: number;
}

export interface TrafficData {
  traffic_density: number;
  jam_factor: number;
  current_speed: number;
  free_flow_speed: number;
  confidence: number;
  nearby_accidents: number;
  source: string;
}

export interface PredictInput {
  latitude: number;
  longitude: number;
  road_type: "Highway" | "City Road" | "Rural Road" | "Mountain Road";
  speed_limit: number;
  number_of_vehicles: number;
  driver_alcohol: 0 | 1;
  vehicle_type: "Car" | "Truck" | "Bus" | "Motorcycle";
  driver_age: number;
  driver_experience: number;
}

export interface PredictResponse {
  severity: "Low" | "Medium" | "High";
  probabilities: {
    Low: number;
    Medium: number;
    High: number;
  };
  confidence: number;
  weather: WeatherData;
  traffic: TrafficData;
  location: {
    latitude: number;
    longitude: number;
  };
  timestamp: string;
}

export interface LocationPredictRequest {
  latitude: number;
  longitude: number;
}

export interface LocationPredictResponse {
  risk_level: "low" | "medium" | "high";
  risk_probability: number;
  recommendation: string;
  weather: WeatherData;
  traffic: TrafficData;
  location: {
    latitude: number;
    longitude: number;
  };
}

export interface BackendHotspot {
  latitude: number;
  longitude: number;
  risk_level: "low" | "medium" | "high";
  risk_count: number;
}

export interface Hotspot {
  latitude: number;
  longitude: number;
  severity: "Low" | "Medium" | "High";
  count: number;
  last_updated: string;
}

export interface BackendHotspotsResponse {
  hotspots: BackendHotspot[];
  total_incidents: number;
}

export interface HotspotsResponse {
  hotspots: Hotspot[];
  total: number;
}

export interface ApiError {
  detail: string | Array<{
    loc: string[];
    msg: string;
    type: string;
  }>;
}

export interface TrafficIncident {
  id: string;
  type: "ACCIDENT" | "CONSTRUCTION" | "ROAD_CLOSED" | "CONGESTION" | "WEATHER" | "BROKEN_DOWN_VEHICLE" | "OTHER";
  severity: number;
  impact: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  description: string;
  location: {
    latitude: number;
    longitude: number;
    description: string;
  };
  start_time: string;
  end_time: string;
  last_updated: string;
  geometry: {
    type: "Point" | "LineString";
    coordinates: number[][] | number[];
  };
}

export interface TrafficIncidentsResponse {
  incidents: TrafficIncident[];
  total_incidents: number;
  search_radius: number;
  center: {
    latitude: number;
    longitude: number;
  };
}

export interface TrafficFlowSegment {
  location_id: string;
  latitude: number;
  longitude: number;
  current_speed: number;
  free_flow_speed: number;
  jam_factor: number;
  confidence: number;
  length: number;
  shape: Array<{ lat: number; lng: number }>;
}

export interface TrafficFlowResponse {
  flow_segments: TrafficFlowSegment[];
  total_segments: number;
  search_radius: number;
  center: {
    latitude: number;
    longitude: number;
  };
}
