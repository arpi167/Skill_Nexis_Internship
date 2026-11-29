import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { apiRequest } from "../api.js";

const AuthContext = createContext(null);
const storageKey = "momentum-access-token";

export function AuthProvider({ children }) {
  const [token, setToken] = useState(() => sessionStorage.getItem(storageKey));
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(() => !sessionStorage.getItem(storageKey));
  const [authError, setAuthError] = useState("");

  const logout = useCallback(() => {
    sessionStorage.removeItem(storageKey);
    setToken(null);
    setUser(null);
    setAuthError("");
  }, []);

  useEffect(() => {
    if (!token) {
      setUser(null);
      setReady(true);
      return undefined;
    }

    let active = true;
    setReady(false);
    apiRequest("/api/auth/me", { token })
      .then(({ user: currentUser }) => {
        if (active) {
          setUser(currentUser);
          setAuthError("");
        }
      })
      .catch((error) => {
        if (!active) {
          return;
        }
        if (error.status === 401) {
          logout();
        } else {
          setAuthError(error.message);
        }
      })
      .finally(() => {
        if (active) {
          setReady(true);
        }
      });

    return () => {
      active = false;
    };
  }, [token, logout]);

  const authenticate = useCallback(async (path, credentials) => {
    const result = await apiRequest(path, {
      method: "POST",
      body: credentials,
    });
    sessionStorage.setItem(storageKey, result.token);
    setAuthError("");
    setUser(result.user);
    setToken(result.token);
    return result.user;
  }, []);

  const login = useCallback(
    (credentials) => authenticate("/api/auth/login", credentials),
    [authenticate],
  );
  const register = useCallback(
    (credentials) => authenticate("/api/auth/register", credentials),
    [authenticate],
  );
  const request = useCallback(
    (path, options = {}) => apiRequest(path, { ...options, token }),
    [token],
  );

  const value = useMemo(
    () => ({ token, user, ready, authError, login, register, logout, request }),
    [token, user, ready, authError, login, register, logout, request],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider.");
  }
  return context;
}
