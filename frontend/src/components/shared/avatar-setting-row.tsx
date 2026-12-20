import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

interface AvatarSettingRowProps {
  avatar: ReactNode;
  title: string;
  description: string;
  onChangeClick: () => void;
}

export function AvatarSettingRow({
  avatar,
  title,
  description,
  onChangeClick,
}: AvatarSettingRowProps) {
  return (
    <Card size="sm" className="bg-muted/40 py-3 shadow-none">
      <CardContent className="flex items-center justify-between gap-3 px-3">
        <div className="flex items-center gap-3">
          {avatar}
          <div>
            <p className="text-sm font-medium">{title}</p>
            <p className="text-xs text-muted-foreground">{description}</p>
          </div>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onChangeClick}
        >
          Change
        </Button>
      </CardContent>
    </Card>
  );
}
