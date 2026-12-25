import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import Register from "./registration-form";
import { AuthAction } from "@/features/auth/types";
import Login from "./login-form";
import { useAuthContext } from "@/features/auth/context";

interface AuthenticationDialogProps {
  setDialog: React.Dispatch<
    React.SetStateAction<{
      isOpen: boolean;
      tab: AuthAction;
    }>
  >;
  dialog: {
    isOpen: boolean;
    tab: AuthAction;
  };
}

export default function AuthenticationDialog({
  setDialog,
  dialog,
}: AuthenticationDialogProps) {
  const { refetchUser } = useAuthContext();

  const onSuccessfulAuthorizationHandler = () => {
    refetchUser();
    setDialog({ ...dialog, isOpen: false });
  };

  return (
    <Dialog
      onOpenChange={(open: boolean) => setDialog({ ...dialog, isOpen: open })}
      open={dialog.isOpen}
    >
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-[420px]">
        <DialogHeader>
          <DialogTitle>
            {dialog.tab === AuthAction.LOGIN
              ? "Welcome back"
              : "Create your account"}
          </DialogTitle>
          <DialogDescription>
            {dialog.tab === AuthAction.LOGIN
              ? "Sign in to view and manage your portfolios."
              : "Start tracking your crypto holdings in one place."}
          </DialogDescription>
        </DialogHeader>
        <Tabs
          onValueChange={(value: string) =>
            setDialog({
              ...dialog,
              tab:
                value === AuthAction.LOGIN
                  ? AuthAction.LOGIN
                  : AuthAction.SIGNUP,
            })
          }
          value={dialog.tab}
        >
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value={AuthAction.LOGIN}>Log In</TabsTrigger>
            <TabsTrigger value={AuthAction.SIGNUP}>Sign Up</TabsTrigger>
          </TabsList>
          <TabsContent value={AuthAction.LOGIN} className="mt-4">
            <Login onLogin={onSuccessfulAuthorizationHandler} />
          </TabsContent>
          <TabsContent value={AuthAction.SIGNUP} className="mt-4">
            <Register onRegister={onSuccessfulAuthorizationHandler} />
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
