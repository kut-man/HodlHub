package com.example.hodlhub.repository;

import com.example.hodlhub.model.Transaction;
import com.example.hodlhub.util.CoinNetAmountProjection;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface TransactionRepository extends JpaRepository<Transaction, Integer> {
  @Query(
      "SELECT c.ticker AS coinTicker, c.name AS coinName, SUM(e.change) AS netAmount "
          + "FROM TransactionEntry e "
          + "JOIN e.coin c "
          + "WHERE e.transaction.portfolio.id = :portfolioId "
          + "GROUP BY c.ticker, c.name")
  List<CoinNetAmountProjection> findNetAmountsByPortfolio(@Param("portfolioId") int portfolioId);

  @EntityGraph(attributePaths = "entries.coin")
  List<Transaction> findByPortfolioIdOrderByDateAscIdAsc(int portfolioId);

  Optional<Transaction> findByIdAndPortfolioUserEmail(int id, String email);
}
