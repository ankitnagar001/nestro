"use client";

import React, {
  createContext,
  useContext,
  useEffect,
  useState,
  useSyncExternalStore,
} from "react";

const AdminThemeContext = createContext({
  theme: "dark",
  toggleTheme: () => {},
  mobileMenuOpen: false,
  setMobileMenuOpen: () => {},
});

const THEME_COOKIE = "nestro_admin_theme";
const THEME_STORAGE_KEY = "nestro_admin_theme";
const themeListeners = new Set();

const subscribeTheme = (callback) => {
  themeListeners.add(callback);
  if (typeof window === "undefined") {
    return () => themeListeners.delete(callback);
  }
  const onStorage = (e) => {
    if (e.key === THEME_STORAGE_KEY) callback();
  };
  window.addEventListener("storage", onStorage);
  return () => {
    themeListeners.delete(callback);
    window.removeEventListener("storage", onStorage);
  };
};

const readStoredTheme = () => {
  try {
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    if (saved === "light" || saved === "dark") return saved;
  } catch {
    // ignore storage access errors
  }
  return null;
};

const persistTheme = (next) => {
  try {
    localStorage.setItem(THEME_STORAGE_KEY, next);
  } catch {
    // ignore storage quota errors
  }
  document.cookie = `${THEME_COOKIE}=${next}; path=/; max-age=31536000; SameSite=Lax`;
};

export function AdminThemeProvider({ children, initialTheme = "dark" }) {
  const theme = useSyncExternalStore(
    subscribeTheme,
    () => readStoredTheme() || initialTheme,
    () => initialTheme
  );
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === "light") {
      root.classList.add("admin-light");
      root.classList.remove("dark");
    } else {
      root.classList.add("dark");
      root.classList.remove("admin-light");
    }
    document.cookie = `${THEME_COOKIE}=${theme}; path=/; max-age=31536000; SameSite=Lax`;
  }, [theme]);

  const toggleTheme = () => {
    const next = theme === "dark" ? "light" : "dark";
    persistTheme(next);
    themeListeners.forEach((cb) => cb());
  };

  return (
    <AdminThemeContext.Provider
      value={{ theme, toggleTheme, mobileMenuOpen, setMobileMenuOpen }}
    >
      <div className="admin-shell min-h-screen w-full flex bg-background text-foreground">
        {children}
      </div>
    </AdminThemeContext.Provider>
  );
}

export const useAdminTheme = () => useContext(AdminThemeContext);
