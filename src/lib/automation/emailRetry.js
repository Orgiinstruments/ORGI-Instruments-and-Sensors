export const MAX_EMAIL_ATTEMPTS = 5;

export function emailFailureState(previousAttempts) {
  const attempts = previousAttempts + 1;
  return { attempts, status: attempts >= MAX_EMAIL_ATTEMPTS ? 'FAILED' : 'RETRYING' };
}
