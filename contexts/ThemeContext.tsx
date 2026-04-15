import React, { createContext, useContext, useState, useEffect } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";

const THEME_KEY = "app_theme_mode";

export type ThemeMode = "light" | "dark";

interface ThemeColors {
  background: string;
  card: string;
  text: string;
  textSecondary: string;
  border: string;
  inputBg: string;
  tabBar: string;
  tabBorder: string;
  statusBar: "light-content" | "dark-content";
}

export const LightColors: ThemeColors = {
  background: "#f8fafc",
  card: "#ffffff",
  text: "#0f172a",
  textSecondary: "#64748b",
  border: "#f1f5f9",
  inputBg: "#ffffff",
  tabBar: "#ffffff",
  tabBorder: "#f1f5f9",
  statusBar: "dark-content",
};

export const DarkColors: ThemeColors = {
  background: "#0f172a",
  card: "#1e293b",
  text: "#f1f5f9",
  textSecondary: "#94a3b8",
  border: "#334155",
  inputBg: "#1e293b",
  tabBar: "#1e293b",
  tabBorder: "#334155",
  statusBar: "light-content",
};

interface ThemeContextType {
  mode: ThemeMode;
  colors: ThemeColors;
  isDark: boolean;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextType>({
  mode: "light",
  colors: LightColors,
  isDark: false,
  toggleTheme: () => {},
});

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [mode, setMode] = useState<ThemeMode>("light");

  useEffect(() => {
    AsyncStorage.getItem(THEME_KEY).then((v) => {
      if (v === "dark" || v === "light") setMode(v);
    });
  }, []);

  const toggleTheme = () => {
    const next = mode === "light" ? "dark" : "light";
    setMode(next);
    AsyncStorage.setItem(THEME_KEY, next);
  };

  return (
    <ThemeContext.Provider
      value={{
        mode,
        colors: mode === "dark" ? DarkColors : LightColors,
        isDark: mode === "dark",
        toggleTheme,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);
