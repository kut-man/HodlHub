import { Button } from "@/components/ui/button";
import { useState } from "react";
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";
import { AuthAction } from "../header-types";
import AuthenticationDialog from "./authentication-dialog";
import { useAuthContext } from "@/lib/use-auth-context";

export default function Authentication() {
  const { isLoggedIn } = useAuthContext();
  const [dialog, setDialog] = useState<{
    isOpen: boolean;
    tab: AuthAction;
  }>({ isOpen: false, tab: AuthAction.LOGIN });

  if (isLoggedIn) {
    return (
      <Button asChild size="sm">
        <Link to="/portfolio">
          Open Portfolio
          <ArrowRight data-icon="inline-end" />
        </Link>
      </Button>
    );
  }

  return (
    <>
      <div className="flex w-fit items-center justify-end gap-2">
        <Button
          type="button"
          onClick={() => setDialog({ tab: AuthAction.LOGIN, isOpen: true })}
          size="sm"
          variant="outline"
        >
          Log In
        </Button>
        <Button
          type="button"
          onClick={() => setDialog({ tab: AuthAction.SIGNUP, isOpen: true })}
          size="sm"
        >
          Sign Up
        </Button>
      </div>
      <AuthenticationDialog setDialog={setDialog} dialog={dialog} />
    </>
  );
}
