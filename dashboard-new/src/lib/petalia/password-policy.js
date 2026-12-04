// Mirrors the backend reset-password rule: at least 8 characters, at most 72 bytes.
export const PASSWORD_MIN_LENGTH = 8;
export const PASSWORD_MAX_BYTES = 72;

export function validateNewPassword(password) {
  if (password.length < PASSWORD_MIN_LENGTH) return `Use at least ${PASSWORD_MIN_LENGTH} characters.`;
  if (new TextEncoder().encode(password).length > PASSWORD_MAX_BYTES) return 'Password is too long (72 bytes maximum).';
  return null;
}
