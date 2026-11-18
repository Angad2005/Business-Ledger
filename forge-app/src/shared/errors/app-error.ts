/** Domain/application error with a machine-readable code for UI display. */
export class AppError extends Error {
  constructor(
    public readonly code: string,
    message: string
  ) {
    super(message);
    this.name = "AppError";
  }
}

export const Errors = {
  notFound: (what: string, id: string) => new AppError("NOT_FOUND", `${what} not found: ${id}`),
  forbidden: (msg: string) => new AppError("FORBIDDEN", msg),
  invalid: (msg: string) => new AppError("INVALID", msg),
};
