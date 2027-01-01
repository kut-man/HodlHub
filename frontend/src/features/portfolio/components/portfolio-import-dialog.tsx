import { type SubmitEvent, useState } from "react";
import { FormErrorAlert } from "@/components/shared/form-error-alert";
import { FormSubmitButton } from "@/components/shared/form-submit-button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Field, FieldDescription, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { usePortfolioContext } from "@/features/portfolio/hooks/use-portfolio-context";
import { usePortfolioImport } from "@/features/portfolio/hooks/use-portfolio-import";
import { usePortfolioImportPreview } from "@/features/portfolio/hooks/use-portfolio-import-preview";
import { PortfolioImportDetails } from "./portfolio-import-details";

interface PortfolioImportDialogBodyProps {
  onClose: () => void;
}

function PortfolioImportDialogBody({
  onClose,
}: PortfolioImportDialogBodyProps) {
  const { selectPortfolio } = usePortfolioContext();
  const [file, setFile] = useState<File>();
  const preview = usePortfolioImportPreview();
  const portfolioImport = usePortfolioImport();

  const handleFileChange = (newFile?: File) => {
    setFile(newFile);
    preview.reset();
    portfolioImport.reset();
    if (newFile) preview.mutate(newFile);
  };

  const handleSubmit = (event: SubmitEvent) => {
    event.preventDefault();
    if (!file) return;
    portfolioImport.mutate(file, {
      onSuccess: ({ portfolioId }) => {
        if (portfolioId) selectPortfolio(portfolioId);
        onClose();
      },
    });
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <DialogHeader>
        <DialogTitle>Import from Binance</DialogTitle>
        <DialogDescription>
          Your whole history becomes a new portfolio. The ones you have stay as
          they are.
        </DialogDescription>
      </DialogHeader>

      <Field>
        <FieldLabel htmlFor="import-file">Transaction Records (CSV)</FieldLabel>
        <Input
          id="import-file"
          type="file"
          accept=".csv,text/csv"
          onChange={({ target }) => handleFileChange(target.files?.[0])}
        />
        <FieldDescription>
          On Binance, open your transaction history and export the Transaction
          Records for all time, with all accounts and coins. Keep the file name,
          because it contains your time zone.
        </FieldDescription>
      </Field>

      <FormErrorAlert
        message={(preview.error ?? portfolioImport.error)?.message}
      />
      {preview.data ? <PortfolioImportDetails preview={preview.data} /> : null}

      <DialogFooter>
        <FormSubmitButton
          isPending={preview.isPending || portfolioImport.isPending}
          disabled={!preview.data || portfolioImport.isPending}
        >
          {preview.isPending ? "Reading the File" : "Import"}
        </FormSubmitButton>
      </DialogFooter>
    </form>
  );
}

interface PortfolioImportDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function PortfolioImportDialog({
  open,
  onOpenChange,
}: PortfolioImportDialogProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[calc(100dvh-2rem)] overflow-y-auto sm:max-w-[420px]">
        <PortfolioImportDialogBody onClose={() => onOpenChange(false)} />
      </DialogContent>
    </Dialog>
  );
}
