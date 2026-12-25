const MASK = "••••••";

export function maskValue(value: string, isVisible: boolean) {
  return isVisible ? value : MASK;
}
