
import { HttpErrorResponse } from '@angular/common/http';

export function getApiErrorMessage(
  error: unknown,
  fallback: string
): string {
  if (!(error instanceof HttpErrorResponse)) {
    return fallback;
  }

  const body = error.error;

  if (typeof body === 'string' && body.trim()) {
    return body;
  }

  if (body && typeof body === 'object') {
    const message =
      body.message ||
      body.errorMessage ||
      body.detail;

    if (typeof message === 'string' && message.trim()) {
      return message;
    }

    if (body.errors && typeof body.errors === 'object') {
      const firstError = Object.values(body.errors)
        .flat()
        .find(value => typeof value === 'string');

      if (firstError) {
        return String(firstError);
      }
    }
  }

  switch (error.status) {
    case 0:
      return 'Unable to connect to CineBook. Please check your internet connection and try again.';

    case 400:
      return 'Some information is invalid. Please check your details and try again.';

    case 401:
      return 'Invalid email or password. Please check your credentials.';

    case 403:
      return 'You do not have permission to perform this action.';

    case 404:
      return 'The requested information could not be found.';

    case 409:
      return 'This information already exists or conflicts with an existing record.';

    case 422:
      return 'Please check the information you entered.';

    case 500:
    case 502:
    case 503:
      return 'Something went wrong on our server. Please try again later.';

    default:
      return fallback;
  }
}
