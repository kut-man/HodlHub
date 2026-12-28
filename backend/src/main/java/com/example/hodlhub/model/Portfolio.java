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
import jakarta.persistence.Table;
import jakarta.persistence.Temporal;
import jakarta.persistence.TemporalType;
import jakarta.persistence.Transient;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.Size;
import java.util.Date;
import java.util.List;
import lombok.Getter;
import lombok.Setter;

@Entity
@Table(name = "Portfolio")
@Getter
@Setter
public class Portfolio {
  @Id
  @Column(name = "id")
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private int id;

  @Column(name = "name")
  @NotEmpty
  @Size(max = 24, message = "Portfolio name should be less then 24 characters!")
  private String name;

  @Column(name = "avatar")
  @NotEmpty
  private String avatar;

  @Transient private Double totalAmount;

  @Transient private Double valueChange24h;

  @Transient private Double valueChangePercentage24h;

  @Transient private List<PortfolioHolding> holdings;

  @Transient private PortfolioStatistics statistics;

  @Column(name = "bg_color")
  @NotEmpty
  private String color;

  @ManyToOne
  @JoinColumn(name = "holder_id", referencedColumnName = "id")
  private User user;

  @Column(name = "created_at")
  @Temporal(TemporalType.TIMESTAMP)
  private Date created;

  @OneToMany(mappedBy = "portfolio", cascade = CascadeType.ALL, orphanRemoval = true)
  private List<Transaction> transactionList;
}
