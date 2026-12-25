import { useForm } from "react-hook-form";
import { AvatarSettingRow } from "@/components/shared/avatar-setting-row";
import { FormErrorAlert } from "@/components/shared/form-error-alert";
import { FormField } from "@/components/shared/form-field";
import { FormSubmitButton } from "@/components/shared/form-submit-button";
import { ImageAvatar } from "@/components/shared/image-avatar";
import { DialogFooter } from "@/components/ui/dialog";
import { FieldGroup } from "@/components/ui/field";
import { useUserUpdate } from "@/features/user/hooks/use-user-update";
import type { User } from "@/features/user/types";

interface UserFormProps {
  user: User;
  onNameChange: (name: string) => void;
  onAvatarChangeClick: () => void;
  onSuccess: () => void;
}

export function UserForm({
  user,
  onNameChange,
  onAvatarChangeClick,
  onSuccess,
}: UserFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ defaultValues: { name: user.name } });
  const { mutate, isPending, error } = useUserUpdate();

  return (
    <form
      onSubmit={handleSubmit(({ name }) =>
        mutate({ ...user, name }, { onSuccess })
      )}
      noValidate
      className="flex flex-col gap-5"
    >
      <FormErrorAlert message={error?.message} />

      <AvatarSettingRow
        avatar={
          <ImageAvatar
            className="size-12"
            alt="Profile Avatar"
            src={user.avatar}
          />
        }
        title="Profile Avatar"
        description="Shown in your account menu"
        onChangeClick={onAvatarChangeClick}
      />

      <FieldGroup>
        <FormField
          {...register("name", {
            required: "Name is required",
            maxLength: {
              value: 24,
              message: "Name cannot exceed 24 characters",
            },
            onChange: (event) => onNameChange(event.target.value),
          })}
          id="profile-name"
          label="Display Name"
          placeholder="Your display name"
          errorMessage={errors.name?.message}
        />
      </FieldGroup>

      <DialogFooter>
        <FormSubmitButton isPending={isPending}>Save Changes</FormSubmitButton>
      </DialogFooter>
    </form>
  );
}
