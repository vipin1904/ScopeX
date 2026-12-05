import type { NextFunction, Request, Response } from 'express';

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  // Never log raw request bodies or sensitive client text
  const message =
    err instanceof Error ? err.message : 'An unexpected server error occurred.';

  if (err && typeof err === 'object' && 'type' in err && err.type === 'entity.too.large') {
    res.status(413).json({
      error: 'Request payload is too large. Please keep your client request under 5,000 characters.',
    });
    return;
  }

  res.status(500).json({
    error:
      process.env.NODE_ENV === 'production'
        ? 'Internal server error. Please try again.'
        : message,
  });
}
