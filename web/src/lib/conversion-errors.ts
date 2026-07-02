import type { ValidationResult } from "./tiptap-validation";

export type ConversionErrorType =
  | "network"
  | "timeout"
  | "validation"
  | "server"
  | "client"
  | "rateLimit"
  | "auth"
  | "invalidFile"
  | "unknown";

export interface ConversionError {
  type: ConversionErrorType;
  message: string;
  details?: string;
  statusCode?: number;
  retryable: boolean;
  suggestion?: string;
  originalError?: any;
}

export interface ErrorMessage {
  title: string;
  description: string;
  suggestion: string;
}

const ERROR_MESSAGES: Record<ConversionErrorType, ErrorMessage> = {
  network: {
    title: "Connection Failed",
    description: "Could not connect to the document conversion service.",
    suggestion:
      "Check your internet connection and try again in a moment.",
  },
  timeout: {
    title: "Conversion Timeout",
    description: "The document conversion took longer than 5 minutes.",
    suggestion:
      "Try converting a smaller document. If the issue persists, contact support.",
  },
  validation: {
    title: "Invalid Document Structure",
    description:
      "The converted document has formatting errors and may not display correctly.",
    suggestion:
      "Try re-saving your DOCX file in Microsoft Word and uploading again.",
  },
  server: {
    title: "Service Unavailable",
    description: "The document conversion service is experiencing issues.",
    suggestion:
      "Please wait a few minutes and try again. If the problem continues, contact support.",
  },
  rateLimit: {
    title: "Too Many Requests",
    description: "You've exceeded the document conversion rate limit.",
    suggestion: "Please wait 30 seconds before trying again.",
  },
  client: {
    title: "Request Error",
    description: "There was an issue with the conversion request.",
    suggestion:
      "Please try again. If the problem persists, contact support.",
  },
  auth: {
    title: "Authentication Failed",
    description:
      "Could not authenticate with the document conversion service.",
    suggestion:
      "This is a system configuration issue. Please contact support.",
  },
  invalidFile: {
    title: "Invalid Document File",
    description: "The uploaded file is not a valid DOCX document.",
    suggestion:
      "Please ensure you're uploading a .docx file created in Microsoft Word.",
  },
  unknown: {
    title: "Conversion Failed",
    description: "An unexpected error occurred during document conversion.",
    suggestion:
      "Please try again. If the problem persists, contact support with the error details.",
  },
};

export function categorizeConversionError(
  error: any,
  validationResult?: ValidationResult,
): ConversionError {
  if (validationResult && !validationResult.valid) {
    return {
      type: "validation",
      message: "Invalid TipTap structure",
      details: validationResult.errors.join("; "),
      retryable: false,
      suggestion: ERROR_MESSAGES.validation.suggestion,
      originalError: error,
    };
  }

  if (error?.name === "AbortError") {
    return {
      type: "timeout",
      message: "Request timeout",
      retryable: true,
      suggestion: ERROR_MESSAGES.timeout.suggestion,
      originalError: error,
    };
  }

  if (error?.name === "TypeError" && error?.message?.includes("fetch")) {
    return {
      type: "network",
      message: "Network error",
      retryable: true,
      suggestion: ERROR_MESSAGES.network.suggestion,
      originalError: error,
    };
  }

  const statusCode = error?.statusCode || error?.status;

  if (statusCode) {
    if (statusCode === 429) {
      return {
        type: "rateLimit",
        message: "Rate limit exceeded",
        statusCode,
        retryable: true,
        suggestion: ERROR_MESSAGES.rateLimit.suggestion,
        originalError: error,
      };
    }

    if (statusCode === 401 || statusCode === 403) {
      return {
        type: "auth",
        message: "Authentication failed",
        statusCode,
        retryable: false,
        suggestion: ERROR_MESSAGES.auth.suggestion,
        originalError: error,
      };
    }

    if (statusCode === 400) {
      return {
        type: "invalidFile",
        message: "Invalid file format",
        statusCode,
        retryable: false,
        suggestion: ERROR_MESSAGES.invalidFile.suggestion,
        originalError: error,
      };
    }

    if (statusCode >= 500) {
      return {
        type: "server",
        message: "Server error",
        statusCode,
        retryable: true,
        suggestion: ERROR_MESSAGES.server.suggestion,
        originalError: error,
      };
    }

    if (statusCode >= 400) {
      return {
        type: "client",
        message: "Client error",
        statusCode,
        retryable: false,
        suggestion: ERROR_MESSAGES.client.suggestion,
        originalError: error,
      };
    }
  }

  return {
    type: "unknown",
    message: error?.message || "Unknown error",
    details: String(error),
    retryable: false,
    suggestion: ERROR_MESSAGES.unknown.suggestion,
    originalError: error,
  };
}

export function getErrorMessage(errorType: ConversionErrorType): ErrorMessage {
  return ERROR_MESSAGES[errorType];
}

export function shouldRetryError(
  error: ConversionError,
  attempt: number,
  maxAttempts: number,
): boolean {
  if (attempt >= maxAttempts) return false;
  return error.retryable;
}
