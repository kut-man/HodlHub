package com.example.hodlhub.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.OneToMany;
import jakarta.persistence.OrderBy;
import jakarta.persistence.Table;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.Size;
import java.util.List;
import lombok.Getter;
import lombok.Setter;

@Entity
@Table(name = "Holder")
@Getter
@Setter
public class User {
  @Id
  @Column(name = "id")
  @GeneratedValue(strategy = GenerationType.IDENTITY)
  private int id;

  @Column(name = "name")
  @NotEmpty
  @Size(min = 2, max = 100, message = "Invalid Username")
  private String name;

  @Column(name = "email")
  @NotEmpty
  @Email(message = "Email should be valid")
  private String email;

  @Column(name = "password_hash")
  @NotEmpty
  private String password;

  @Column(name = "avatar_url")
  private String avatar;

  @OneToMany(mappedBy = "user")
  @OrderBy("id")
  private List<Portfolio> portfolioList;
}
