import { createContext } from "react";
import type { User } from "@/features/profile/types";

export interface AuthContextValue {
  isLoggedIn?: boolean;
  user: User;
  refetchUser: () => void;
}

export const AuthContext = createContext<AuthContextValue | null>(null);
