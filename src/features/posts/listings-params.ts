import { locateCategory } from '@/features/catalog/tree';
import { parsePriceRangeParam } from '@/features/posts/price';
import type { Category } from '@/types/api';

export const DEFAULT_PRICE = '';

export type ListingsState = {
  categoryId: string | null;
  searchValue: string;
  page: number;
  exchange: boolean;
  hasPhoto: boolean;
  minPrice: string;
  maxPrice: string;
  dynamicFilters: Record<string, string | boolean>;
};

type SearchParamsRecord = Record<string, string | string[] | undefined>;

function firstParam(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

function parsePrice(value?: string) {
  return parsePriceRangeParam(value) ?? { minPrice: DEFAULT_PRICE, maxPrice: DEFAULT_PRICE };
}

function parseDynamicFilters(value?: string) {
  if (!value || value.length > 5_000) return {};
  try {
    const parsed: unknown = JSON.parse(value);
    if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) return {};
    const filters: Record<string, string | boolean> = {};
    for (const [key, item] of Object.entries(parsed)) {
      if (!/^[a-zA-Z0-9_-]{1,80}$/.test(key)) continue;
      if (typeof item === 'boolean') {
        filters[key] = item;
      } else if (typeof item === 'string' && item.length <= 500) {
        if (item !== '') filters[key] = item;
      }
    }
    return filters;
  } catch {
    return {};
  }
}

export function parseListingsState(params: SearchParamsRecord): ListingsState {
  const rawCategory = firstParam(params.categoryID);
  const categoryId =
    rawCategory && /^[a-zA-Z0-9_-]{1,80}$/.test(rawCategory) ? rawCategory : null;
  const rawValue = firstParam(params.value)?.trim() ?? '';
  const searchValue = rawValue.length <= 200 ? rawValue : rawValue.slice(0, 200);
  const rawPage = firstParam(params.page);
  const parsedPage = rawPage && /^\d+$/.test(rawPage) ? Number(rawPage) : 1;
  const page = Number.isSafeInteger(parsedPage) && parsedPage >= 1 && parsedPage <= 100_000 ? parsedPage : 1;
  const rawPrice = firstParam(params.price);
  const { minPrice, maxPrice } = parsePrice(rawPrice);

  return {
    categoryId,
    searchValue,
    page,
    exchange: firstParam(params.exchange) === 'true',
    hasPhoto: firstParam(params.hasPhoto) === 'true',
    minPrice,
    maxPrice,
    dynamicFilters: parseDynamicFilters(firstParam(params.filters)),
  };
}

export function listingsSearchParams(state: ListingsState, currentSearch: string) {
  const params = new URLSearchParams(currentSearch);
  for (const key of ['categoryID', 'value', 'page', 'exchange', 'hasPhoto', 'price', 'filters']) {
    params.delete(key);
  }
  if (state.categoryId) params.set('categoryID', state.categoryId);
  if (state.searchValue) params.set('value', state.searchValue);
  if (state.page > 1) params.set('page', String(state.page));
  if (state.exchange) params.set('exchange', 'true');
  if (state.hasPhoto) params.set('hasPhoto', 'true');
  if (state.minPrice !== DEFAULT_PRICE || state.maxPrice !== DEFAULT_PRICE) {
    const low = state.minPrice === DEFAULT_PRICE ? '' : state.minPrice;
    const high = state.maxPrice === DEFAULT_PRICE ? '' : state.maxPrice;
    params.set('price', `${low}|${high}`);
  }
  const filterEntries = Object.entries(state.dynamicFilters).filter(([, value]) => value !== '');
  if (filterEntries.length) params.set('filters', JSON.stringify(Object.fromEntries(filterEntries)));
  const search = params.toString();
  return search ? `/listings?${search}` : '/listings';
}

/** Keep only category-specific filters supported by the target category. */
export function compatibleDynamicFilters(
  categories: Category[] | undefined,
  categoryId: string | null,
  dynamicFilters: Record<string, string | boolean>,
) {
  if (!categoryId || !categories) return {};
  const selected = locateCategory(categories, categoryId)?.selected;
  if (!selected) return {};
  const next: Record<string, string | boolean> = {};
  for (const [slug, value] of Object.entries(dynamicFilters)) {
    const field = selected.filters.find((item) => item.slug === slug);
    if (!field) continue;
    if (field.type === 'checkbox' && typeof value === 'boolean') {
      next[slug] = value;
    } else if (
      field.type === 'selectbox' &&
      typeof value === 'string' &&
      field.options.includes(value)
    ) {
      next[slug] = value;
    }
  }
  return next;
}

/** Apply a category atomically while preserving compatible general filters. */
export function applyCategoryToListingsState(
  categories: Category[] | undefined,
  state: ListingsState,
  categoryId: string | null,
): ListingsState {
  return {
    ...state,
    categoryId,
    dynamicFilters: compatibleDynamicFilters(categories, categoryId, state.dynamicFilters),
    page: 1,
  };
}

function searchToRecord(search: string): SearchParamsRecord {
  const record: SearchParamsRecord = {};
  for (const [key, value] of new URLSearchParams(search)) {
    if (!(key in record)) record[key] = value;
  }
  return record;
}

/** Read the applied category from the current browser location (listings page only). */
export function getCategoryIdFromLocation(pathname: string, search: string): string | null {
  if (pathname !== '/listings') return null;
  return parseListingsState(searchToRecord(search)).categoryId;
}

/** Build a listings URL for applying a category from the header or mobile menu. */
export function categoryListingsHref(
  categories: Category[] | undefined,
  pathname: string,
  search: string,
  categoryId: string | null,
) {
  const onListings = pathname === '/listings';
  const currentSearch = onListings ? search : '';
  const current = onListings ? parseListingsState(searchToRecord(search)) : parseListingsState({});
  const next = applyCategoryToListingsState(categories, current, categoryId);
  return listingsSearchParams(next, currentSearch);
}
