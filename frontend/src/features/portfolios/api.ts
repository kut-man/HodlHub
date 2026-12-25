import { apiRequest } from "@/lib/api-request";
import type {
  AssetIdentifier,
  ChartInterval,
  Portfolio,
  PortfolioHistoryPoint,
  PortfolioInput,
  PortfolioSummary,
} from "./types";

export function fetchPortfolios() {
  return apiRequest<PortfolioSummary[]>("/portfolio", {
    fallbackError: "Couldn't load your portfolios",
  });
}

export function fetchPortfolio(id: number) {
  return apiRequest<Portfolio>(`/portfolio/${id}`, {
    fallbackError: "Couldn't load portfolio details",
  });
}

export function fetchPortfolioHistory(id: number, interval: ChartInterval) {
  return apiRequest<PortfolioHistoryPoint[]>(
    `/portfolio/${id}/chart/${interval}`,
    { fallbackError: "Failed to fetch historical chart data" }
  );
}

export function createPortfolio(input: PortfolioInput) {
  return apiRequest("/portfolio", {
    method: "POST",
    body: JSON.stringify(input),
    fallbackError: "Failed to create portfolio",
  });
}

export function updatePortfolio(id: number, input: PortfolioInput) {
  return apiRequest(`/portfolio/${id}`, {
    method: "PUT",
    body: JSON.stringify(input),
    fallbackError: "Failed to update portfolio",
  });
}

export function deletePortfolio(id: number) {
  return apiRequest(`/portfolio/${id}`, {
    method: "DELETE",
    fallbackError: "Failed to remove portfolio",
  });
}

export function deleteAsset({ portfolioId, ticker }: AssetIdentifier) {
  return apiRequest(`/portfolio/${portfolioId}/${ticker}`, {
    method: "DELETE",
    fallbackError: "Failed to remove asset",
  });
}
