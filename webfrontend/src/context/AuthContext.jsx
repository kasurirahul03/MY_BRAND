import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

const AuthContext = createContext(null);

// Read saved login data synchronously, so the very first render already knows the user
const getStoredUser = () => {
  try {
    const storedUser = localStorage.getItem("user");
    const storedToken = localStorage.getItem("token");

    if (storedUser && storedToken) {
      return JSON.parse(storedUser);
    }
  } catch {
    // corrupted data, fall through and clear it
  }

  localStorage.removeItem("user");
  localStorage.removeItem("token");
  return null;
};

export function AuthProvider({ children }) {
  const [user, setUser] = useState(getStoredUser);

  // Save to storage AND update React state, so the UI changes instantly
  const login = useCallback((token, userData) => {
    localStorage.setItem("token", token);
    localStorage.setItem("user", JSON.stringify(userData));
    setUser(userData);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    setUser(null);
  }, []);

  // Keep multiple tabs in sync (login/logout in one tab updates the others)
  useEffect(() => {
    const handleStorage = (event) => {
      if (event.key === "user" || event.key === "token" || event.key === null) {
        setUser(getStoredUser());
      }
    };

    window.addEventListener("storage", handleStorage);
    return () => window.removeEventListener("storage", handleStorage);
  }, []);

  const value = useMemo(
    () => ({
      user,
      login,
      logout,
      isAuthenticated: !!user,
      loading: false, // kept so existing code using `loading` doesn't break
    }),
    [user, login, logout]
  );

  return (
    <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside <AuthProvider>");
  }

  return context;
}