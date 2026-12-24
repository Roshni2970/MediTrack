import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { apiRequest } from "../utils/api.js";

// Context stores the logged-in user and token so every page can use them.
const AuthContext = createContext();

export function AuthProvider({ children }) {
  const [token, setToken] = useState(localStorage.getItem("token"));
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // When the app opens (or refreshes), check that the saved token is still valid
  useEffect(() => {
    let cancelled = false;

    async function checkToken() {
      if (!token) {
        setLoading(false);
        return;
      }
      // Login/register already provided the user object, so skip an extra /auth/me call
      if (user) {
        setLoading(false);
        return;
      }
      setLoading(true);
      try {
        const data = await apiRequest("/auth/me", "GET", null, token);
        if (!cancelled) {
          setUser(data.user);
        }
      } catch (error) {
        if (!cancelled) {
          // Token is wrong or expired, so log the user out
          localStorage.removeItem("token");
          setToken(null);
          setUser(null);
        }
      }
      if (!cancelled) {
        setLoading(false);
      }
    }

    checkToken();
    return () => {
      cancelled = true;
    };
  }, [token, user]);

  // Called after a successful register or login
  const login = useCallback((data) => {
    localStorage.setItem("token", data.token);
    setToken(data.token);
    setUser(data.user);
    setLoading(false);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem("token");
    setToken(null);
    setUser(null);
    setLoading(false);
  }, []);

  return (
    <AuthContext.Provider value={{ token, user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

// Small helper so pages can write: const { user } = useAuth();
export function useAuth() {
  return useContext(AuthContext);
}
