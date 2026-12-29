package com.example.hodlhub.repository;

import com.example.hodlhub.model.Coin;
import com.example.hodlhub.model.Transaction;
import com.example.hodlhub.util.CoinNetAmountProjection;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface TransactionRepository extends JpaRepository<Transaction, Integer> {
  @Query(
      "SELECT c.ticker AS coinTicker, c.name AS coinName, "
          + "SUM(CASE WHEN t.transactionType = 'BUY' THEN t.amount ELSE -t.amount END) AS netAmount "
          + "FROM Transaction t "
          + "JOIN t.coin c "
          + "WHERE t.portfolio.id = :portfolioId "
          + "GROUP BY c.ticker, c.name")
  List<CoinNetAmountProjection> findNetAmountsByPortfolio(@Param("portfolioId") int portfolioId);

  List<Transaction> findByPortfolioIdOrderByDateAscIdAsc(int portfolioId);

  List<Transaction> findByPortfolioIdAndCoinOrderById(int portfolioId, Coin coin);

  Optional<Transaction> findByIdAndPortfolioUserEmail(int id, String email);
}
