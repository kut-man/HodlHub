import { FolderPlus } from "lucide-react";
import { EmptyState } from "@/components/shared/empty-state";
import PortfolioDialog from "./portfolio-dialog/portfolio-dialog";

export default function EmptyDashboard() {
  return (
    <div className="flex min-h-screen w-full items-center justify-center p-6">
      <EmptyState
        className="max-w-lg"
        icon={<FolderPlus className="size-5" />}
        title="Create your first portfolio"
        description="Track balances, allocation, and profit & loss across your crypto holdings in one place."
        action={<PortfolioDialog />}
      />
    </div>
  );
}
