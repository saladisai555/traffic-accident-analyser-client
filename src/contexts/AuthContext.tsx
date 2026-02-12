"use client";

import { createContext, useContext, useEffect, useState, ReactNode } from "react";
import { useRouter } from "next/navigation";
import api from "@/lib/api";
import { User, AuthLoginRequest, AuthRegisterRequest, AuthVerifyOtpRequest } from "@/types/api";

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  login: (credentials: AuthLoginRequest) => Promise<void>;
  register: (data: AuthRegisterRequest) => Promise<void>;
  verifyOtp: (data: AuthVerifyOtpRequest) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    const token = localStorage.getItem("access_token");
    if (token) {
      fetchUser();
    } else {
      setIsLoading(false);
    }
  }, []);

  const fetchUser = async () => {
    try {
      const response = await api.get<User>("/auth/me");
      setUser(response.data);
    } catch (error) {
      localStorage.removeItem("access_token");
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (credentials: AuthLoginRequest) => {
    const response = await api.post("/auth/login", credentials);
    const { access_token } = response.data;
    localStorage.setItem("access_token", access_token);
    await fetchUser();
    router.push("/dashboard");
  };

  const register = async (data: AuthRegisterRequest) => {
    await api.post("/auth/register", data);
  };

  const verifyOtp = async (data: AuthVerifyOtpRequest) => {
    await api.post("/auth/verify-otp", data);
  };

  const logout = () => {
    localStorage.removeItem("access_token");
    setUser(null);
    router.push("/login");
  };

  return (
    <AuthContext.Provider value={{ user, isLoading, login, register, verifyOtp, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
