package com.example.hodlhub.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import java.math.BigDecimal;
import lombok.Getter;
import lombok.Setter;

/** One coin that went up or down in a transaction. */
@Entity
@Table(name = "Transaction_entry")
@Getter
@Setter
public class TransactionEntry {
  @Id
  @Column(name = "id")
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private int id;

  @ManyToOne
  @JoinColumn(name = "transaction_id", referencedColumnName = "id")
  private Transaction transaction;

  @ManyToOne
  @JoinColumn(name = "coin_id", referencedColumnName = "id")
  private Coin coin;

  /** Above zero for coins that came in, below zero for coins that went out. */
  @Column(name = "change")
  private BigDecimal change;

  /** What was given or received for the coins, in USD. Zero for a reward or a loss. */
  @Column(name = "value")
  private BigDecimal value;
}
