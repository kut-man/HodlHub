import { Button } from "@/components/ui/button";
import { useState } from "react";
import { AuthAction } from "../header-types";
import AuthenticationDialog from "./authentication-dialog";

export default function Authentication() {
  const [dialog, setDialog] = useState<{
    isOpen: boolean;
    tab: AuthAction;
  }>({ isOpen: false, tab: AuthAction.LOGIN });

  return (
    <>
      <div className="flex w-fit items-center justify-end gap-2">
        <Button
          onClick={() => setDialog({ tab: AuthAction.LOGIN, isOpen: true })}
          size="sm"
          variant="outline"
        >
          Log In
        </Button>
        <Button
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
