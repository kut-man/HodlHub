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
import type { PortfolioDialogProps } from "./portfolio-dialog-interfaces";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import PortfolioIcon from "../portfolio-list/portfolio-icon";
import { useForm, type SubmitHandler } from "react-hook-form";
import { useContext, useEffect } from "react";
import { GlobalContext } from "@/lib/portfolio-context";
import {
  upsertPortfolioAsync,
  type UpsertPortfolioAsyncProps,
} from "./portfolio-dialog-functions";
import { toast } from "sonner";
import { FormErrorAlert } from "@/components/shared/form-error-alert";
import { AvatarSettingRow } from "@/components/shared/avatar-setting-row";

type FormValues = {
  name: string;
};

export function UpsertPortfolio({
  changeCurrentDialogPage,
  onPortfolioCreate,
  iconProperties,
  editPortfolio,
  portfolioName = "",
  setPortfolioName,
}: PortfolioDialogProps) {
  const { portfolio } = useContext(GlobalContext);
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormValues>({ defaultValues: { name: portfolioName } });

  useEffect(() => {
    reset({ name: portfolioName });
  }, [portfolioName, reset]);

  const queryClient = useQueryClient();

  const { mutate, isPending, error, isError } = useMutation({
    mutationFn: (data: UpsertPortfolioAsyncProps) => upsertPortfolioAsync(data),
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["portfolio"] });
    },
    onSuccess: () => {
      toast.success(editPortfolio ? "Portfolio updated" : "Portfolio created");
      onPortfolioCreate();
    },
  });

  const onSubmit: SubmitHandler<FormValues> = (values) =>
    mutate({
      data: {
        ...iconProperties,
        name: values.name,
      },
      id: editPortfolio ? portfolio?.id : undefined,
    });

  const nameRegister = register("name", {
    required: "Portfolio name is required",
    maxLength: {
      value: 24,
      message: "Portfolio name cannot exceed 24 characters",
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
          <PortfolioIcon
            size="large"
            color={iconProperties.color}
            avatar={iconProperties.avatar}
          />
        }
        title="Portfolio Icon"
        description="Shown in your sidebar switcher"
        onChangeClick={changeCurrentDialogPage}
      />

      <FieldGroup>
        <Field data-invalid={!!errors.name || undefined}>
          <FieldLabel htmlFor="portfolio-name">Portfolio Name</FieldLabel>
          <Input
            {...nameRegister}
            id="portfolio-name"
            placeholder="e.g. Main Portfolio"
            aria-invalid={!!errors.name}
            onChange={(e) => {
              nameRegister.onChange(e);
              setPortfolioName?.(e.target.value);
            }}
          />
          {errors.name ? <FieldError>{errors.name.message}</FieldError> : null}
        </Field>
      </FieldGroup>

      <DialogFooter>
        <Button
          type="submit"
          disabled={isPending}
          className="w-full"
          data-testid="upsert-portfolio-button"
        >
          {isPending ? <Spinner data-icon="inline-start" /> : null}
          {editPortfolio ? "Save Changes" : "Create Portfolio"}
        </Button>
      </DialogFooter>
    </form>
  );
}
