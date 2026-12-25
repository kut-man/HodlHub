import { cn } from "cn";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

interface ImageAvatarProps {
  src?: string;
  alt: string;
  className?: string;
}

export function ImageAvatar({ src, alt, className }: ImageAvatarProps) {
  const initials = alt.trim().slice(0, 2).toUpperCase() || "?";

  return (
    <Avatar
      className={cn(
        "shrink-0 after:mix-blend-normal dark:after:mix-blend-normal",
        className
      )}
    >
      <AvatarImage src={src} alt={alt} />
      <AvatarFallback className="text-[10px] font-medium">
        {initials}
      </AvatarFallback>
    </Avatar>
  );
}
