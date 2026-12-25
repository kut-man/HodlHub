export type AuthTab = "login" | "registration";

export interface AuthLoginInput {
  email: string;
  password: string;
}

export interface AuthRegistrationInput extends AuthLoginInput {
  name: string;
  recaptchaToken: string;
}

export interface AuthEmailVerificationInput extends AuthLoginInput {
  code: string;
}
