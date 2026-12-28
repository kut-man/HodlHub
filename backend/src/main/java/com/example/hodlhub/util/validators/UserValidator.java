package com.example.hodlhub.util.validators;

import com.example.hodlhub.dto.request.AuthRegistrationInput;
import com.example.hodlhub.repository.UserRepository;
import org.springframework.stereotype.Component;
import org.springframework.validation.Errors;
import org.springframework.validation.Validator;

@Component
public class UserValidator implements Validator {

  private final UserRepository userRepository;

  public UserValidator(UserRepository userRepository) {
    this.userRepository = userRepository;
  }

  @Override
  public boolean supports(Class<?> clazz) {
    return AuthRegistrationInput.class.equals(clazz);
  }

  @Override
  public void validate(Object target, Errors errors) {
    AuthRegistrationInput input = (AuthRegistrationInput) target;

    if (userRepository.existsByEmail(input.email())) {
      errors.rejectValue("email", "409", "This email is taken!");
    }
  }
}
