
export interface ErrorState {
  message: string;
  status?: number;
}

export const getErrorState = (error: unknown): ErrorState => {
  if (error instanceof Error) {
    return {
      message: error.message,
    };
  }

  if (
    typeof error === "object" &&
    error !== null &&
    "message" in error &&
    typeof error.message === "string"
  ) {
    return {
      message: error.message,
    };
  }

  return {
    message: "Une erreur inattendue est survenue.",
  };
};
