import { useCallback, useMemo, useState, type ReactNode } from "react";
import { api } from "../api/api";
import { AuthContext } from "./AuthContext";

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  // Kept in memory only, so a page refresh signs the user out.
  const [token, setToken] = useState<string | null>(null);

  const login = useCallback(async (username: string, password: string) => {
    const session = await api.login(username, password);
    setToken(session.token);
  }, []);

  const clearSession = useCallback(() => setToken(null), []);

  const logout = useCallback(async () => {
    try {
      if (token) await api.logout(token);
    } finally {
      // Leave the vault even if the server could not be reached.
      setToken(null);
    }
  }, [token]);

  const value = useMemo(
    () => ({ token, login, logout, clearSession }),
    [token, login, logout, clearSession],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
