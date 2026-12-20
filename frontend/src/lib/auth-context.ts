import { createContext } from "react";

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

export const AuthContext = createContext<AuthContextValue>(
  {} as AuthContextValue
);
