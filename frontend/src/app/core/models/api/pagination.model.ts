/**
 * FoodBridge Pagination Contracts
 *
 * Task: FE-005.01
 *
 * Defines reusable pagination, sorting
 * and paginated dataset interfaces.
 */


/**
 * Supported sorting directions.
 */
export type SortDirection = 'asc' | 'desc';


/**
 * Standard pagination configuration.
 *
 * FoodBridge uses zero-based page indexing.
 */
export const PAGINATION_DEFAULTS = {

    PAGE: 0,

    SIZE: 20,

    MAX_SIZE: 100,

    SORT_DIRECTION: 'desc',

} as const;


/**
 * Standard pagination request parameters.
 */
export interface PaginationParams {

    readonly page?: number;

    readonly size?: number;

    readonly sortBy?: string;

    readonly sortDirection?: SortDirection;

}


/**
 * Extended pagination parameters
 * for searchable datasets.
 */
export interface SearchPaginationParams
    extends PaginationParams {

    readonly search?: string;

}


/**
 * Pagination metadata returned by the API.
 */
export interface PaginationMetadata {

    readonly page: number;

    readonly size: number;

    readonly totalElements: number;

    readonly totalPages: number;

    readonly numberOfElements: number;

    readonly first: boolean;

    readonly last: boolean;

    readonly hasNext: boolean;

    readonly hasPrevious: boolean;

}


/**
 * Generic paginated dataset.
 *
 * T represents the type of records
 * contained in the paginated response.
 */
export interface PaginatedData<T> {

    readonly items: readonly T[];

    readonly pagination: PaginationMetadata;

}