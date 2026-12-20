import { Button } from "@/components/ui/button";
import { DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { AlertCircle, Loader2 } from "lucide-react";
import { useForm, type SubmitHandler } from "react-hook-form";
import { editProfileAsync } from "./profile-dialog-functions";
import { useAuthContext } from "@/lib/use-auth-context";
import type { Holder } from "@/lib/auth-context-provider";
import AvatarWithSkeleton from "@/components/shared/avatar-with-skeleton";

type FormValues = {
  name: string;
};

export function EditProfile({
  changeCurrentDialogPage,
  onProfileEdit,
  formData,
  onNameChange,
}: {
  changeCurrentDialogPage: () => void;
  onProfileEdit: () => void;
  formData: {
    profileUrl: string;
    profileName: string;
  };
  onNameChange: (name: string) => void;
}) {
  const { data } = useAuthContext();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>({ defaultValues: { name: formData.profileName } });

  const queryClient = useQueryClient();

  const { mutate, isPending, error, isError } = useMutation({
    mutationFn: (payload: Holder) => editProfileAsync(payload),
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["user"] });
    },
    onSuccess: onProfileEdit,
  });

  const onSubmit: SubmitHandler<FormValues> = ({ name }) =>
    mutate({
      ...data,
      avatar: formData.profileUrl,
      name,
    });

  const nameRegister = register("name", {
    required: "Name is required",
    maxLength: {
      value: 24,
      message: "Name cannot exceed 24 characters",
    },
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      {isError ? (
        <Alert variant="destructive">
          <AlertCircle className="size-4" />
          <AlertDescription>{error.message}</AlertDescription>
        </Alert>
      ) : null}

      <div className="flex items-center justify-between rounded-lg border border-border bg-muted/40 p-3">
        <div className="flex items-center gap-3">
          <AvatarWithSkeleton
            className="size-12"
            alt="Profile Avatar"
            src={formData.profileUrl}
          />
          <div>
            <p className="text-sm font-medium">Profile Avatar</p>
            <p className="text-xs text-muted-foreground">
              Shown in your account menu
            </p>
          </div>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={changeCurrentDialogPage}
        >
          Change
        </Button>
      </div>

      <Field>
        <FieldLabel htmlFor="profile-name">Display Name</FieldLabel>
        <Input
          {...nameRegister}
          id="profile-name"
          aria-invalid={!!errors.name}
          onChange={(e) => {
            nameRegister.onChange(e);
            onNameChange(e.target.value);
          }}
        />
        {errors.name ? <FieldError>{errors.name.message}</FieldError> : null}
      </Field>

      <DialogFooter>
        <Button type="submit" disabled={isPending} className="w-full">
          {isPending ? <Loader2 className="size-4 animate-spin" /> : "Save"}
        </Button>
      </DialogFooter>
    </form>
  );
}
