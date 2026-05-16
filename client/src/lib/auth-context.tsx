import React, { createContext, useContext, useState, useEffect, useCallback } from "react";

interface User {
  username: string;
}

interface AuthContextType {
  user: User | null;
  loading: boolean;
  login: (username: string, password: string) => { success: boolean; error?: string };
  register: (username: string, password: string) => { success: boolean; error?: string };
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

const USERS_KEY = "nutriscan_users";
const SESSION_KEY = "nutriscan_session";

function getUsers(): Record<string, string> {
  try {
    return JSON.parse(localStorage.getItem(USERS_KEY) || "{}");
  } catch {
    return {};
  }
}

function saveUsers(users: Record<string, string>) {
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
}

// Simple hash for password (not cryptographically secure, but adequate for localStorage demo)
function hashPassword(password: string): string {
  let hash = 0;
  for (let i = 0; i < password.length; i++) {
    const char = password.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash |= 0;
  }
  return "h_" + Math.abs(hash).toString(36) + "_" + password.length;
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const session = localStorage.getItem(SESSION_KEY);
    if (session) {
      try {
        const parsed = JSON.parse(session);
        if (parsed.username) {
          setUser({ username: parsed.username });
        }
      } catch {}
    }
    setLoading(false);
  }, []);

  const login = useCallback((username: string, password: string) => {
    const trimmed = username.trim().toLowerCase();
    if (!trimmed || !password) {
      return { success: false, error: "Please enter username and password" };
    }
    const users = getUsers();
    const hashed = hashPassword(password);
    if (!users[trimmed]) {
      return { success: false, error: "Account not found. Please register first." };
    }
    if (users[trimmed] !== hashed) {
      return { success: false, error: "Incorrect password" };
    }
    const u = { username: trimmed };
    setUser(u);
    localStorage.setItem(SESSION_KEY, JSON.stringify(u));
    return { success: true };
  }, []);

  const register = useCallback((username: string, password: string) => {
    const trimmed = username.trim().toLowerCase();
    if (!trimmed) {
      return { success: false, error: "Please enter a username" };
    }
    if (trimmed.length < 3) {
      return { success: false, error: "Username must be at least 3 characters" };
    }
    if (!password || password.length < 4) {
      return { success: false, error: "Password must be at least 4 characters" };
    }
    const users = getUsers();
    if (users[trimmed]) {
      return { success: false, error: "Username already taken" };
    }
    const hashed = hashPassword(password);
    users[trimmed] = hashed;
    saveUsers(users);
    // Initialize empty user data
    const emptyData = {
      meals: [],
      goals: { id: 1, calories: 2100, protein: 130, carbs: 210, fat: 70 },
      weights: [],
      habits: [],
      activities: [],
      nextMealId: 1,
      nextWeightId: 1,
      nextHabitId: 1,
      nextActivityId: 1,
    };
    localStorage.setItem(`nutriscan_data_${trimmed}`, JSON.stringify(emptyData));
    const u = { username: trimmed };
    setUser(u);
    localStorage.setItem(SESSION_KEY, JSON.stringify(u));
    return { success: true };
  }, []);

  const logout = useCallback(() => {
    setUser(null);
    localStorage.removeItem(SESSION_KEY);
  }, []);

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
