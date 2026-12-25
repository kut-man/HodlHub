import { type ReactNode, useState } from "react";
import { PortfolioContext } from "@/features/portfolio/context";
import { usePortfolioList } from "@/features/portfolio/hooks/use-portfolio-list";

const SELECTED_PORTFOLIO_STORAGE_KEY = "selectedPortfolio";
const BALANCE_VISIBILITY_STORAGE_KEY = "privacyMode";

function getStoredPortfolioId() {
  const id = Number.parseInt(
    sessionStorage.getItem(SELECTED_PORTFOLIO_STORAGE_KEY) ?? "",
    10
  );
  return Number.isNaN(id) ? null : id;
}

interface PortfolioProviderProps {
  children: ReactNode;
}

export function PortfolioProvider({ children }: PortfolioProviderProps) {
  const { data: portfolios } = usePortfolioList();
  const [selectedId, setSelectedId] = useState(getStoredPortfolioId);
  const [isBalanceVisible, setIsBalanceVisible] = useState(
    () => localStorage.getItem(BALANCE_VISIBILITY_STORAGE_KEY) !== "false"
  );

  const portfolio =
    portfolios?.find(({ id }) => id === selectedId) ?? portfolios?.[0];

  const selectPortfolio = (id: number) => {
    setSelectedId(id);
    sessionStorage.setItem(SELECTED_PORTFOLIO_STORAGE_KEY, String(id));
  };

  const toggleBalanceVisibility = () => {
    setIsBalanceVisible(!isBalanceVisible);
    localStorage.setItem(
      BALANCE_VISIBILITY_STORAGE_KEY,
      String(!isBalanceVisible)
    );
  };

  return (
    <PortfolioContext
      value={{
        portfolio,
        selectPortfolio,
        isBalanceVisible,
        toggleBalanceVisibility,
      }}
    >
      {children}
    </PortfolioContext>
  );
}
