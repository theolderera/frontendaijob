export const unwrapApiData = <T = unknown>(payload: any): T => {
  if (payload?.data !== undefined) return payload.data as T;
  return payload as T;
};

export const parseApiError = (error: any, fallback = "Something went wrong") =>
  error?.response?.data?.description?.[0] ||
  error?.response?.data?.message ||
  error?.message ||
  fallback;

export interface PagedResult<T> {
  items: T[];
  page: number;
  totalPages: number;
  hasNext: boolean;
  hasPrevious: boolean;
  totalCount: number;
}

export const normalizePagedResult = <T>(
  payload: any,
  fallbackPage = 1,
): PagedResult<T> => {
  const itemsRaw = payload?.items || payload?.Items || payload?.data?.items || [];
  return {
    items: Array.isArray(itemsRaw) ? (itemsRaw as T[]) : [],
    page: Number(payload?.page ?? payload?.Page ?? fallbackPage),
    totalPages: Number(payload?.totalPages ?? payload?.TotalPages ?? 1),
    hasNext: Boolean(payload?.hasNext ?? payload?.HasNext ?? false),
    hasPrevious: Boolean(payload?.hasPrevious ?? payload?.HasPrevious ?? fallbackPage > 1),
    totalCount: Number(payload?.totalCount ?? payload?.TotalCount ?? 0),
  };
};
