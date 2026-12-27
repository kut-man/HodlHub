export const USER_NAME_RULES = {
  setValueAs: (value: string) => value.trim(),
  required: "Name is required",
  minLength: {
    value: 2,
    message: "Name must be at least 2 characters",
  },
  maxLength: {
    value: 24,
    message: "Name cannot exceed 24 characters",
  },
};
