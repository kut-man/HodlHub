import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { AuthTab } from "@/features/auth/types";
import { AuthLoginForm } from "./auth-login-form";
import { AuthRegistrationForm } from "./auth-registration-form";

interface AuthDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  tab: AuthTab;
  onTabChange: (tab: AuthTab) => void;
}

export function AuthDialog({
  open,
  onOpenChange,
  tab,
  onTabChange,
}: AuthDialogProps) {
  const handleSuccess = () => onOpenChange(false);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-[420px]">
        <DialogHeader>
          <DialogTitle>
            {tab === "login" ? "Welcome back" : "Create your account"}
          </DialogTitle>
          <DialogDescription>
            {tab === "login"
              ? "Sign in to view and manage your portfolios."
              : "Start tracking your crypto holdings in one place."}
          </DialogDescription>
        </DialogHeader>
        <Tabs
          value={tab}
          onValueChange={(value) => onTabChange(value as AuthTab)}
        >
          <TabsList activateOnFocus className="grid w-full grid-cols-2">
            <TabsTrigger value="login">Log In</TabsTrigger>
            <TabsTrigger value="registration">Sign Up</TabsTrigger>
          </TabsList>
          <TabsContent value="login" className="mt-4">
            <AuthLoginForm onSuccess={handleSuccess} />
          </TabsContent>
          <TabsContent value="registration" className="mt-4">
            <AuthRegistrationForm onSuccess={handleSuccess} />
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
