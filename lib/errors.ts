/** Maps raw HTTP status codes to the canonical user-facing copy from prd.md §10. */
export function copyForStatus(status: number): string {
  switch (status) {
    case 400:
      return "Invalid request. Please check your message and try again.";
    case 401:
    case 403:
      return "Authentication problem. Check your API key in Settings.";
    case 404:
      return "This model or endpoint isn't available right now.";
    case 408:
      return "The request timed out. Try again.";
    case 429:
      return "Rate limit reached. Wait a moment and try again.";
    case 500:
      return "The AI gateway is having trouble. Try again shortly.";
    case 502:
    case 503:
    case 504:
      return "The AI gateway is having trouble. Try again shortly.";
    default:
      return "Generation failed. The selected model may be temporarily unavailable. Try again or choose another model.";
  }
}

export const MODELS_LOAD_ERROR =
  "Unable to load models. The AI gateway did not respond. Try again.";

export const GENERATION_GENERIC_ERROR =
  "Generation failed. The selected model may be temporarily unavailable. Try again or choose another model.";

export class ApiRequestError extends Error {
  status: number;
  constructor(status: number, message?: string) {
    super(message || copyForStatus(status));
    this.status = status;
    this.name = "ApiRequestError";
  }
}
