import { Button } from "@/components/ui/button";
import { DialogFooter } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import type { PortfolioDialogProps } from "./portfolio-dialog-interfaces";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { AlertCircle, Loader2 } from "lucide-react";
import PortfolioIcon from "../portfolio-list/portfolio-icon";
import { useForm, type SubmitHandler } from "react-hook-form";
import { useContext } from "react";
import { GlobalContext } from "@/pages/portfolio";
import {
  upsertPortfolioAsync,
  type UpsertPortfolioAsyncProps,
} from "./portfolio-dialog-functions";

type FormValues = {
  name: string;
};

export function UpsertPortfolio({
  changeCurrentDialogPage,
  onPortfolioCreate,
  iconProperties,
  editPortfolio,
  portfolioName,
  setPortfolioName,
}: PortfolioDialogProps) {
  const { portfolio } = useContext(GlobalContext);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<FormValues>(
    portfolioName ? { defaultValues: { name: portfolioName } } : {}
  );

  const queryClient = useQueryClient();

  const { mutate, isPending, error, isError } = useMutation({
    mutationFn: (data: UpsertPortfolioAsyncProps) => upsertPortfolioAsync(data),
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ["portfolio"] });
    },
    onSuccess: onPortfolioCreate,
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
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
      {isError ? (
        <Alert variant="destructive">
          <AlertCircle className="size-4" />
          <AlertDescription>{error.message}</AlertDescription>
        </Alert>
      ) : null}

      <div className="flex items-center justify-between rounded-lg border border-border bg-muted/40 p-3">
        <div className="flex items-center gap-3">
          <PortfolioIcon
            size="large"
            color={iconProperties.color}
            avatar={iconProperties.avatar}
          />
          <div>
            <p className="text-sm font-medium">Portfolio Icon</p>
            <p className="text-xs text-muted-foreground">
              Shown in your sidebar switcher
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

      <DialogFooter>
        <Button
          type="submit"
          disabled={isPending}
          className="w-full"
          data-testid="upsert-portfolio-button"
        >
          {isPending ? (
            <Loader2 className="size-4 animate-spin" />
          ) : editPortfolio ? (
            "Save Changes"
          ) : (
            "Create Portfolio"
          )}
        </Button>
      </DialogFooter>
    </form>
  );
}
