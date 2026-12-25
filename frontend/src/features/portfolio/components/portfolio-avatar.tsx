import { cn } from "cn";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import type { PortfolioAvatarInput } from "@/features/portfolio/types";

const SIZE_CLASS_NAMES = {
  small: "size-6 text-xs",
  large: "size-12 text-xl",
};

interface PortfolioAvatarProps {
  portfolio: PortfolioAvatarInput;
  size: keyof typeof SIZE_CLASS_NAMES;
}

export function PortfolioAvatar({ portfolio, size }: PortfolioAvatarProps) {
  return (
    <Avatar className={cn("shrink-0 select-none", SIZE_CLASS_NAMES[size])}>
      <AvatarFallback style={{ backgroundColor: portfolio.color }}>
        {portfolio.avatar}
      </AvatarFallback>
    </Avatar>
  );
}
