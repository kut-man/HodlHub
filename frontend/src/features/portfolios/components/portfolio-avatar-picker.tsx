import { useState } from "react";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import { DialogFooter } from "@/components/ui/dialog";
import {
  PORTFOLIO_COLORS,
  PORTFOLIO_EMOJIS,
} from "@/features/portfolios/constants";
import type { PortfolioIcon } from "@/features/portfolios/types";
import { PortfolioAvatar } from "./portfolio-avatar";

interface PortfolioAvatarPickerProps {
  defaultIcon: PortfolioIcon;
  onApply: (icon: PortfolioIcon) => void;
}

export function PortfolioAvatarPicker({
  defaultIcon,
  onApply,
}: PortfolioAvatarPickerProps) {
  const [selectedIcon, setSelectedIcon] = useState<PortfolioIcon>({
    color: defaultIcon.color,
    avatar: defaultIcon.avatar,
  });
  const [hoveredIcon, setHoveredIcon] = useState<Partial<PortfolioIcon>>({});

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col items-center gap-4">
        <PortfolioAvatar
          size="large"
          icon={{ ...selectedIcon, ...hoveredIcon }}
        />

        <div className="flex flex-wrap items-center justify-center gap-2.5">
          {PORTFOLIO_COLORS.map((color) => (
            <Button
              key={color}
              type="button"
              variant="ghost"
              size="icon-xs"
              aria-label={`Select color ${color}`}
              aria-pressed={selectedIcon.color === color}
              onClick={() => setSelectedIcon({ ...selectedIcon, color })}
              onMouseEnter={() => setHoveredIcon({ color })}
              onMouseLeave={() => setHoveredIcon({})}
              className={cn(
                "rounded-full transition-transform hover:scale-110",
                selectedIcon.color === color &&
                  "ring-2 ring-primary ring-offset-2 ring-offset-background"
              )}
              style={{ backgroundColor: color }}
            />
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <p className="text-xs font-medium text-muted-foreground">Icon</p>
        <div className="grid grid-cols-6 gap-2">
          {PORTFOLIO_EMOJIS.map((emoji) => (
            <Button
              key={emoji}
              type="button"
              variant="ghost"
              aria-label={`Select icon ${emoji}`}
              aria-pressed={selectedIcon.avatar === emoji}
              onClick={() =>
                setSelectedIcon({ ...selectedIcon, avatar: emoji })
              }
              onMouseEnter={() => setHoveredIcon({ avatar: emoji })}
              onMouseLeave={() => setHoveredIcon({})}
              className={cn(
                "size-10 rounded-lg text-2xl",
                selectedIcon.avatar === emoji &&
                  "bg-muted ring-2 ring-primary/60"
              )}
            >
              {emoji}
            </Button>
          ))}
        </div>
      </div>

      <DialogFooter>
        <Button
          type="button"
          onClick={() => onApply(selectedIcon)}
          className="w-full"
        >
          Apply Icon
        </Button>
      </DialogFooter>
    </div>
  );
}
