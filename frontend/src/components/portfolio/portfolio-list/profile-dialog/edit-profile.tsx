import { Button } from "@/components/ui/button";
import { DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field";
import { Spinner } from "@/components/ui/spinner";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useEffect } from "react";
import { useForm, type SubmitHandler } from "react-hook-form";
import { editProfileAsync } from "./profile-dialog-functions";
import { useAuthContext } from "@/lib/use-auth-context";
import type { Holder } from "@/lib/auth-context";
import AvatarWithSkeleton from "@/components/shared/avatar-with-skeleton";
import { toast } from "sonner";
import { FormErrorAlert } from "@/components/shared/form-error-alert";
import { AvatarSettingRow } from "@/components/shared/avatar-setting-row";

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
    reset,
    formState: { errors },
  } = useForm<FormValues>({ defaultValues: { name: formData.profileName } });

  useEffect(() => {
    reset({ name: formData.profileName });
  }, [formData.profileName, reset]);

  const queryClient = useQueryClient();

  const { mutate, isPending, error, isError } = useMutation({
    mutationFn: (payload: Holder) => editProfileAsync(payload),
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["user"] });
    },
    onSuccess: () => {
      toast.success("Profile updated");
      onProfileEdit();
    },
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
    <form
      onSubmit={handleSubmit(onSubmit)}
      noValidate
      className="flex flex-col gap-5"
    >
      <FormErrorAlert message={isError ? error.message : null} />

      <AvatarSettingRow
        avatar={
          <AvatarWithSkeleton
            className="size-12"
            alt="Profile Avatar"
            src={formData.profileUrl}
          />
        }
        title="Profile Avatar"
        description="Shown in your account menu"
        onChangeClick={changeCurrentDialogPage}
      />

      <FieldGroup>
        <Field data-invalid={!!errors.name || undefined}>
          <FieldLabel htmlFor="profile-name">Display Name</FieldLabel>
          <Input
            {...nameRegister}
            id="profile-name"
            placeholder="Your display name"
            aria-invalid={!!errors.name}
            onChange={(e) => {
              nameRegister.onChange(e);
              onNameChange(e.target.value);
            }}
          />
          {errors.name ? <FieldError>{errors.name.message}</FieldError> : null}
        </Field>
      </FieldGroup>

      <DialogFooter>
        <Button type="submit" disabled={isPending} className="w-full">
          {isPending ? <Spinner data-icon="inline-start" /> : null}
          Save Changes
        </Button>
      </DialogFooter>
    </form>
  );
}
