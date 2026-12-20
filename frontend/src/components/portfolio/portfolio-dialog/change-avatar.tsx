import { useState } from "react";
import { Button } from "@/components/ui/button";
import { DialogFooter } from "@/components/ui/dialog";
import { emojis, avatarBackground, type AvatarValues } from "./avatar-assets";
import type { ChangeAvatarProps } from "./portfolio-dialog-interfaces";
import PortfolioIcon from "../portfolio-list/portfolio-icon";
import { cn } from "@/lib/utils";

export function ChangeAvatar({
  changeProfileAvatar,
  iconProperties,
}: ChangeAvatarProps) {
  const [selectedColor, setSelectedColor] = useState(iconProperties.color);
  const [selectedLogo, setSelectedLogo] = useState(iconProperties.avatar);
  const [hoveredColor, setHoveredColor] = useState<AvatarValues["color"] | null>(
    null
  );
  const [hoveredLogo, setHoveredLogo] = useState<AvatarValues["avatar"] | null>(
    null
  );

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col items-center gap-4">
        <PortfolioIcon
          size="large"
          color={hoveredColor ?? selectedColor}
          avatar={hoveredLogo ?? selectedLogo}
        />

        <div className="flex flex-wrap items-center justify-center gap-2.5">
          {avatarBackground.map((color) => (
            <Button
              key={color}
              type="button"
              variant="ghost"
              size="icon-sm"
              aria-label={`Select color ${color}`}
              aria-pressed={selectedColor === color}
              onClick={() => setSelectedColor(color)}
              onMouseEnter={() => setHoveredColor(color)}
              onMouseLeave={() => setHoveredColor(null)}
              className={cn(
                "size-6 rounded-full p-0 transition-transform hover:scale-110",
                selectedColor === color &&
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
          {emojis.map((emoji) => (
            <Button
              key={emoji}
              type="button"
              variant="ghost"
              aria-label={`Select icon ${emoji}`}
              aria-pressed={selectedLogo === emoji}
              onClick={() => setSelectedLogo(emoji)}
              onMouseEnter={() => setHoveredLogo(emoji)}
              onMouseLeave={() => setHoveredLogo(null)}
              className={cn(
                "size-10 rounded-lg text-2xl",
                selectedLogo === emoji && "bg-muted ring-2 ring-primary/60"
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
          onClick={() =>
            changeProfileAvatar({
              color: selectedColor,
              avatar: selectedLogo,
            })
          }
          className="w-full"
        >
          Apply Icon
        </Button>
      </DialogFooter>
    </div>
  );
}
