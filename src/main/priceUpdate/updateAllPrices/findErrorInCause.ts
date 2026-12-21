const findErrorInCause = <T extends Error>(
  error: unknown,
  ErrorClass: new () => T,
): T | undefined => {
  const visitedErrors = new Set<Error>();
  let currentError = error;

  while (currentError instanceof Error && !visitedErrors.has(currentError)) {
    if (currentError instanceof ErrorClass) {
      return currentError;
    }

    visitedErrors.add(currentError);
    currentError = currentError.cause;
  }

  return undefined;
};

export default findErrorInCause;
