export interface SuccessBody<T> {
  success: true;
  data: T;
  meta?: unknown;
}

export interface ErrorBody {
  success: false;
  error: { code: string; message: string; details?: unknown };
}

export const ok = <T>(data: T, meta?: unknown): SuccessBody<T> =>
  meta === undefined ? { success: true, data } : { success: true, data, meta };

export const fail = (code: string, message: string, details?: unknown): ErrorBody => ({
  success: false,
  error: details === undefined ? { code, message } : { code, message, details },
});
