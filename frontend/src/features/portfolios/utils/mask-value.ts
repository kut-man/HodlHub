import { PRIVACY_MASK } from "@/features/portfolios/constants";

export function maskValue(value: string, isVisible: boolean) {
  return isVisible ? value : PRIVACY_MASK;
}
