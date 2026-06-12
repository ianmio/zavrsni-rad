export type SearchParamValue = string | string[] | undefined;
export type SearchParams = Record<string, SearchParamValue>;

export function getStringParam(
  searchParams: SearchParams,
  key: string
): string | undefined {
  const value = searchParams[key];

  if (Array.isArray(value)) {
    return value[0];
  }

  return value;
}

export function getArrayParam(searchParams: SearchParams, key: string): string[] {
  const value = searchParams[key];

  if (Array.isArray(value)) {
    return value.filter(Boolean);
  }

  return value ? [value] : [];
}

export function getNumberParam(
  searchParams: SearchParams,
  key: string
): number | undefined {
  const value = getStringParam(searchParams, key);

  if (!value) {
    return undefined;
  }

  const parsedValue = Number(value);

  return Number.isFinite(parsedValue) ? parsedValue : undefined;
}

export function createSearchParamsString(
  currentParams: SearchParams,
  updates: Record<string, string | string[] | undefined | null>
) {
  const params = new URLSearchParams();

  for (const [key, value] of Object.entries(currentParams)) {
    if (Array.isArray(value)) {
      value.filter(Boolean).forEach(entry => params.append(key, entry));
      continue;
    }

    if (value) {
      params.set(key, value);
    }
  }

  for (const [key, value] of Object.entries(updates)) {
    params.delete(key);

    if (Array.isArray(value)) {
      value.filter(Boolean).forEach(entry => params.append(key, entry));
      continue;
    }

    if (value) {
      params.set(key, value);
    }
  }

  return params.toString();
}

export function getNextSortOrder(
  currentSortBy: string | undefined,
  currentSortOrder: string | undefined,
  nextSortBy: string
) {
  if (currentSortBy === nextSortBy && currentSortOrder === 'asc') {
    return 'desc';
  }

  return 'asc';
}
