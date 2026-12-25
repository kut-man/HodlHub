import { createContext } from "react";
import type { User } from "@/features/user/types";

export interface AuthContextValue {
  isLoggedIn?: boolean;
  user: User;
  refetchUser: () => void;
}

export const AuthContext = createContext<AuthContextValue | null>(null);
