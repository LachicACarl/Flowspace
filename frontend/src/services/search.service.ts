import { request } from './client';
import type { ApiSearchResponse, ApiSearchResult } from '../types/api';

export const searchService = {
  search: (query: string): Promise<ApiSearchResult[]> =>
    request<ApiSearchResponse>(`/search?q=${encodeURIComponent(query)}`).then((result) => result.results),
};
