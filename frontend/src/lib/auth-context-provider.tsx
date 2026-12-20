import { type ReactNode, useEffect, useState } from "react";
import { USER_URL } from "./api";
import { useQuery } from "@tanstack/react-query";
import { Skeleton } from "@/components/ui/skeleton";
import { ErrorState } from "@/components/shared/error-state";
import {
  AuthContext,
  type ApiResponse,
  type Holder,
} from "./auth-context";

export default function AuthContextProvider({
  children,
}: {
  children: ReactNode;
}) {
  const { data, refetch, isPending, isLoading, isError, isSuccess } = useQuery<
    ApiResponse<Holder>
  >({
    queryKey: ["user"],
    queryFn: async () => {
      const res = await fetch(USER_URL, {
        method: "GET",
        credentials: "include",
      });
      if (res.status === 401 || res.status === 403) {
        return {
          status: res.status,
          code: "UNAUTHORIZED",
          message: "Not authenticated",
          timestamp: "",
          path: USER_URL,
        };
      }
      if (!res.ok) {
        throw new Error("Unable to reach the server");
      }
      return (await res.json()) as ApiResponse<Holder>;
    },
  });

  const [isLoggedIn, setIsLoggedIn] = useState<boolean | undefined>();

  useEffect(() => {
    if (isSuccess && data && data.status === 200) {
      setIsLoggedIn(true);
    } else if ((isSuccess && data) || isError) {
      setIsLoggedIn(false);
    }
  }, [data, isError, isSuccess]);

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

  if (isLoading) {
    return (
      <div className="flex min-h-screen w-full items-center justify-center bg-background p-6">
        <div className="flex flex-col items-center gap-3">
          <Skeleton className="size-8 rounded-md" />
          <Skeleton className="h-3 w-24" />
        </div>
      </div>
    );
  }

  const userData = data?.data
    ? {
        ...data.data,
        avatar: data.data.avatar || "https://github.com/shadcn.png",
      }
    : { name: "", email: "", avatar: "" };

  return (
    <AuthContext.Provider
      value={{ isLoggedIn, refetchUser: refetch, isPending, data: userData }}
    >
      {children}
    </AuthContext.Provider>
  );
}
