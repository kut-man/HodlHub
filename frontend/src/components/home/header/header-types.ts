export type RegisterFields = {
  name: string;
  email: string;
  password: string;
  repeatPassword: string;
  recaptchaToken: string;
};

export type LoginFields = {
  email: string;
  password: string;
};

export type VerifyEmailFields = LoginFields & { code: string };

export type ErrorResponse = {
  errors?: FieldError[];
  timestamp: string;
  path: string;
  status: number;
  code: string;
  message?: string;
};

export type FieldError = {
  field: string;
  message: string;
};

export const AuthAction = {
  LOGIN: "login",
  SIGNUP: "signup",
} as const;

export type AuthAction = (typeof AuthAction)[keyof typeof AuthAction];
