import { apiFetch, PORTFOLIO_URL } from "@/lib/api";
import type { AvatarValues } from "./avatar-assets";

export type UpsertPortfolioAsyncProps = {
  id?: number;
  data: AvatarValues & { name: string };
};

export const upsertPortfolioAsync = ({
  data,
  id,
}: UpsertPortfolioAsyncProps) =>
  apiFetch(id ? `${PORTFOLIO_URL}/${id}` : PORTFOLIO_URL, {
    method: id ? "PUT" : "POST",
    body: JSON.stringify(data),
    fallbackError: id
      ? "Failed to update portfolio"
      : "Failed to create portfolio",
  });
