import { useState, useEffect, createContext, useContext } from "react";
import { setAuthTokenGetter } from "@workspace/api-client-react";
import { Customer } from "@workspace/api-client-react";

interface AuthState {
  token: string | null;
  user: Customer | null;
}

interface AuthContextType extends AuthState {
  login: (token: string, user: Customer) => void;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AuthState>(() => {
    const token = localStorage.getItem("crm_token");
    const userStr = localStorage.getItem("crm_user");
    return {
      token,
      user: userStr ? JSON.parse(userStr) : null,
    };
  });

  useEffect(() => {
    setAuthTokenGetter(() => state.token);
  }, [state.token]);

  const login = (token: string, user: Customer) => {
    localStorage.setItem("crm_token", token);
    localStorage.setItem("crm_user", JSON.stringify(user));
    setState({ token, user });
  };

  const logout = () => {
    localStorage.removeItem("crm_token");
    localStorage.removeItem("crm_user");
    setState({ token: null, user: null });
  };

  return (
    <AuthContext.Provider value={{ ...state, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
