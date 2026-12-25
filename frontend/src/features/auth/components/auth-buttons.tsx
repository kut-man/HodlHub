import { ArrowRight } from "lucide-react";
import { Link } from "react-router";
import { Button, buttonVariants } from "@/components/ui/button";
import { useAuthContext } from "@/features/auth/hooks/use-auth-context";
import type { AuthTab } from "@/features/auth/types";

interface AuthButtonsProps {
  onAuthClick: (tab: AuthTab) => void;
}

export function AuthButtons({ onAuthClick }: AuthButtonsProps) {
  const { isLoggedIn } = useAuthContext();

  if (isLoggedIn) {
    return (
      <Link to="/portfolio" className={buttonVariants({ size: "sm" })}>
        Open Portfolio
        <ArrowRight data-icon="inline-end" />
      </Link>
    );
  }

  return (
    <div className="flex w-fit items-center justify-end gap-2">
      <Button
        type="button"
        onClick={() => onAuthClick("login")}
        size="sm"
        variant="outline"
      >
        Log In
      </Button>
      <Button
        type="button"
        onClick={() => onAuthClick("registration")}
        size="sm"
      >
        Sign Up
      </Button>
    </div>
  );
}
