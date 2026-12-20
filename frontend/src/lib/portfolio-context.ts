import { createContext } from "react";
import type { AvatarValues } from "@/components/portfolio/portfolio-dialog/avatar-assets";

export interface GlobalContextValue {
  privacy: boolean;
  portfolio?: { id: number; name: string } & AvatarValues;
}

export const GlobalContext = createContext<GlobalContextValue>({
  privacy: true,
});
