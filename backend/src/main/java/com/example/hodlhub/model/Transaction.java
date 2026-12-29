package com.example.hodlhub.model;

import com.example.hodlhub.util.enums.TransactionType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import jakarta.validation.constraints.Min;
import java.math.BigDecimal;
import java.time.OffsetDateTime;
import lombok.Getter;
import lombok.Setter;

@Entity
@Table(name = "Transaction")
@Getter
@Setter
public class Transaction {
  @Id
  @Column(name = "id")
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private int id;

  @Enumerated(EnumType.STRING)
  @Column(name = "type", columnDefinition = "transaction_type")
  private TransactionType transactionType;

  @Min(value = 0, message = "")
  @Column(name = "amount")
  private BigDecimal amount;

  @ManyToOne
  @JoinColumn(name = "coin_id", referencedColumnName = "id")
  private Coin coin;

  @Min(value = 0)
  @Column(name = "price_per_unit")
  private BigDecimal pricePerCoin;

  @ManyToOne
  @JoinColumn(name = "portfolio_id", referencedColumnName = "id")
  private Portfolio portfolio;

  @Column(name = "date")
  private OffsetDateTime date;
}
