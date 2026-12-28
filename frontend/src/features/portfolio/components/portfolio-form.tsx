import { useForm } from "react-hook-form";
import { AvatarSettingRow } from "@/components/shared/avatar-setting-row";
import { FormErrorAlert } from "@/components/shared/form-error-alert";
import { FormField } from "@/components/shared/form-field";
import { FormSubmitButton } from "@/components/shared/form-submit-button";
import { DialogFooter } from "@/components/ui/dialog";
import { FieldGroup } from "@/components/ui/field";
import { usePortfolioSave } from "@/features/portfolio/hooks/use-portfolio-save";
import type { PortfolioInput } from "@/features/portfolio/types";
import { PortfolioAvatar } from "./portfolio-avatar";

interface PortfolioFormProps {
  portfolioId?: number;
  draft: PortfolioInput;
  onNameChange: (name: string) => void;
  onAvatarChangeClick: () => void;
  onSuccess: () => void;
}

export function PortfolioForm({
  portfolioId,
  draft,
  onNameChange,
  onAvatarChangeClick,
  onSuccess,
}: PortfolioFormProps) {
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({ defaultValues: { name: draft.name } });
  const { mutate, isPending, error } = usePortfolioSave(portfolioId);

  return (
    <form
      onSubmit={handleSubmit(({ name }) =>
        mutate({ ...draft, name }, { onSuccess })
      )}
      noValidate
      className="flex flex-col gap-5"
    >
      <FormErrorAlert message={error?.message} />

      <AvatarSettingRow
        avatar={<PortfolioAvatar size="large" portfolio={draft} />}
        title="Portfolio Icon"
        description="Shown in your sidebar switcher"
        onChangeClick={onAvatarChangeClick}
      />

      <FieldGroup>
        <FormField
          {...register("name", {
            setValueAs: (value: string) => value.trim(),
            required: "Portfolio name is required",
            maxLength: {
              value: 24,
              message: "Portfolio name cannot exceed 24 characters",
            },
            onChange: (event) => onNameChange(event.target.value),
          })}
          id="portfolio-name"
          label="Portfolio Name"
          autoComplete="off"
          placeholder="e.g. Main Portfolio"
          errorMessage={errors.name?.message}
          autoFocus
        />
      </FieldGroup>

      <DialogFooter>
        <FormSubmitButton isPending={isPending}>
          {portfolioId ? "Save Changes" : "Create Portfolio"}
        </FormSubmitButton>
      </DialogFooter>
    </form>
  );
}
