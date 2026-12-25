import type { ReactNode } from "react";
import { ErrorState } from "@/components/shared/error-state";
import { PageLoader } from "@/components/shared/page-loader";
import { AuthContext } from "@/features/auth/context";
import { useUser } from "@/features/user/hooks/use-user";

const DEFAULT_USER_AVATAR = "https://github.com/shadcn.png";

interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const { data, refetch, isLoading, isError, isSuccess } = useUser();

  if (isError) {
    return (
      <div className="flex min-h-screen w-full items-center justify-center bg-background p-6">
        <ErrorState
          className="max-w-md"
          title="Unable to connect to HodlHub"
          message="We couldn't verify your session. Check your connection and try again."
          onRetry={() => refetch()}
        />
      </div>
    );
  }

  if (isLoading) return <PageLoader />;

  const user = data
    ? { ...data, avatar: data.avatar || DEFAULT_USER_AVATAR }
    : { name: "", email: "", avatar: "" };

  return (
    <AuthContext
      value={{
        isLoggedIn: isSuccess ? Boolean(data) : undefined,
        user,
        refetchUser: refetch,
      }}
    >
      {children}
    </AuthContext>
  );
}
