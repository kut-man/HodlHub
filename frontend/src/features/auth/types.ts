export type AuthTab = "login" | "registration";

export interface LoginInput {
  email: string;
  password: string;
}

export interface RegistrationInput extends LoginInput {
  name: string;
  recaptchaToken: string;
}

export interface EmailVerificationInput extends LoginInput {
  code: string;
}
