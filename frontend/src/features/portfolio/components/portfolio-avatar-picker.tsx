import { useState } from "react";
import { cn } from "cn";
import { Button } from "@/components/ui/button";
import { DialogFooter } from "@/components/ui/dialog";
import {
  PORTFOLIO_COLORS,
  PORTFOLIO_EMOJIS,
} from "@/features/portfolio/constants";
import type { PortfolioAvatarInput } from "@/features/portfolio/types";
import { PortfolioAvatar } from "./portfolio-avatar";

interface PortfolioAvatarPickerProps {
  defaultAvatar: PortfolioAvatarInput;
  onApply: (avatar: PortfolioAvatarInput) => void;
}

export function PortfolioAvatarPicker({
  defaultAvatar,
  onApply,
}: PortfolioAvatarPickerProps) {
  const [selection, setSelection] = useState<PortfolioAvatarInput>({
    color: defaultAvatar.color,
    avatar: defaultAvatar.avatar,
  });
  const [hovered, setHovered] = useState<Partial<PortfolioAvatarInput>>({});

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col items-center gap-4">
        <PortfolioAvatar
          size="large"
          portfolio={{ ...selection, ...hovered }}
        />

        <div className="flex flex-wrap items-center justify-center gap-2.5">
          {PORTFOLIO_COLORS.map((color) => (
            <Button
              key={color}
              type="button"
              variant="ghost"
              size="icon-xs"
              aria-label={`Select color ${color}`}
              aria-pressed={selection.color === color}
              onClick={() => setSelection({ ...selection, color })}
              onMouseEnter={() => setHovered({ color })}
              onMouseLeave={() => setHovered({})}
              className={cn(
                "rounded-full transition-transform hover:scale-110",
                selection.color === color &&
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
              aria-pressed={selection.avatar === emoji}
              onClick={() => setSelection({ ...selection, avatar: emoji })}
              onMouseEnter={() => setHovered({ avatar: emoji })}
              onMouseLeave={() => setHovered({})}
              className={cn(
                "size-10 rounded-lg text-2xl",
                selection.avatar === emoji && "bg-muted ring-2 ring-primary/60"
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
          onClick={() => onApply(selection)}
          className="w-full"
        >
          Apply Icon
        </Button>
      </DialogFooter>
    </div>
  );
}
