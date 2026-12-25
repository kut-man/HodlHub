import { createContext, useContext } from "react";

export type Holder = {
  name: string;
  email: string;
  avatar: string;
};

export type ApiResponse<T = unknown> = {
  status: number;
  code: string;
  message: string;
  data?: T;
  timestamp: string;
  path: string;
};

export type AuthContextValue = {
  isLoggedIn?: boolean;
  refetchUser: () => void;
  isPending: boolean;
  data: Holder;
};

export const AuthContext = createContext<AuthContextValue | null>(null);

export function useAuthContext() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error(
      "useAuthContext must be used within an AuthContextProvider"
    );
  }
  return context;
}
