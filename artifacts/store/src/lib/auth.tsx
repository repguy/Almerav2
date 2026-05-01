import { createContext, useContext, useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Customer, AuthResponse } from "@workspace/api-client-react";
import { setAuthTokenGetter } from "@workspace/api-client-react";

interface AuthContextType {
  user: Customer | null;
  token: string | null;
  isAuthenticated: boolean;
  isAdmin: boolean;
  login: (authResponse: AuthResponse) => void;
  logout: () => void;
  updateUser: (user: Customer) => void;
}

const AuthContext = createContext<AuthContextType | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<Customer | null>(null);
  const [token, setToken] = useState<string | null>(() => {
    return localStorage.getItem("auth_token");
  });
  const queryClient = useQueryClient();

  useEffect(() => {
    setAuthTokenGetter(() => localStorage.getItem("auth_token"));
    
    // If we have a token, we might want to fetch the user profile here,
    // but the app uses useGetMe in the tree, so we can just let it fetch
    // or we can initialize it from localStorage if we saved it.
    const savedUser = localStorage.getItem("auth_user");
    if (savedUser && token) {
      try {
        setUser(JSON.parse(savedUser));
      } catch (e) {
        // ignore
      }
    }
  }, [token]);

  const login = (data: AuthResponse) => {
    if (data.token) {
      localStorage.setItem("auth_token", data.token);
      setToken(data.token);
    }
    if (data.customer) {
      localStorage.setItem("auth_user", JSON.stringify(data.customer));
      setUser(data.customer);
    }
  };

  const logout = () => {
    localStorage.removeItem("auth_token");
    localStorage.removeItem("auth_user");
    setToken(null);
    setUser(null);
    queryClient.clear();
  };

  const updateUser = (updatedUser: Customer) => {
    localStorage.setItem("auth_user", JSON.stringify(updatedUser));
    setUser(updatedUser);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        token,
        isAuthenticated: !!token,
        isAdmin: !!user?.isAdmin,
        login,
        logout,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
