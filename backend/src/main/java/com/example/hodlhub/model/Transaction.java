package com.example.hodlhub.model;

import jakarta.persistence.CascadeType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OrderBy;
import jakarta.persistence.Table;
import java.math.BigDecimal;
import java.time.OffsetDateTime;
import java.util.ArrayList;
import java.util.List;
import lombok.Getter;
import lombok.Setter;

/**
 * Something is given and something is received: 100 USDT for 0.06 ETH. Each coin has its own entry.
 * US dollars have none, because everything is measured in them. The first entry is the coin that
 * was bought or sold, and the others are what it was traded with.
 */
@Entity
@Table(name = "Transaction")
@Getter
@Setter
public class Transaction {
  @Id
  @Column(name = "id")
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private int id;

  @ManyToOne
  @JoinColumn(name = "portfolio_id", referencedColumnName = "id")
  private Portfolio portfolio;

  @Column(name = "date")
  private OffsetDateTime date;

  @OneToMany(mappedBy = "transaction", cascade = CascadeType.ALL, orphanRemoval = true)
  @OrderBy("id")
  private List<TransactionEntry> entries = new ArrayList<>();

  public void addEntry(Coin coin, BigDecimal change, BigDecimal value) {
    TransactionEntry entry = new TransactionEntry();
    entry.setTransaction(this);
    entry.setCoin(coin);
    entry.setChange(change);
    entry.setValue(value);
    entries.add(entry);
  }
}
