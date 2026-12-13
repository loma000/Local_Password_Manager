import { createContext, useContext } from "react";

export interface AuthContextValue {
  token: string | null;
  login: (username: string, password: string) => Promise<void>;
  /** Ends the session on the server, then clears the token. */
  logout: () => Promise<void>;
  /** Clears the token only, for when the server has already rejected it. */
  clearSession: () => void;
}

export const AuthContext = createContext<AuthContextValue | null>(null);

export const useAuth = () => {
  const value = useContext(AuthContext);
  if (!value) throw new Error("useAuth must be used inside AuthProvider");
  return value;
};
