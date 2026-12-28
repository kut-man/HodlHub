package com.example.hodlhub.repository;

import com.example.hodlhub.model.EmailVerification;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface EmailVerificationRepository extends JpaRepository<EmailVerification, Integer> {
  Optional<EmailVerification> findByEmail(String email);
}
