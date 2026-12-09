/**
 * FoodBridge Mock Query Utilities
 *
 * Task: FE-005.09
 */

import type {
    PaginatedData,
    PaginationMetadata,
} from '../../core/models';

import {
    PAGINATION_DEFAULTS,
} from '../../core/models/api/pagination.model';

import {
    API_ERROR_CODES,
} from '../../core/models/api/api-error.model';

import type {
    MockQueryOptions,
    MockSortValue,
} from './mock-database.types';

import {
    MockDatabaseError,
} from './mock-database-error';


function normalizeSearch(
    value: unknown,
): string {

    if (
        typeof value !== 'string' &&
        typeof value !== 'number' &&
        typeof value !== 'boolean'
    ) {

        return '';

    }

    return String(value)
        .normalize('NFKC')
        .trim()
        .toLocaleLowerCase();

}


/**
 * Searches only explicitly selected fields.
 */
export function matchesMockSearch<T>(
    record: T,
    search: string,
    fields: readonly ((record: T) => unknown)[],
): boolean {

    const normalizedSearch =
        normalizeSearch(search);

    if (!normalizedSearch) {

        return true;

    }

    return fields.some(field =>

        normalizeSearch(
            field(record),
        ).includes(normalizedSearch),

    );

}


function compareMockValues(
    first: MockSortValue,
    second: MockSortValue,
): number {

    if (
        typeof first === 'number' &&
        typeof second === 'number'
    ) {

        return first - second;

    }

    if (
        typeof first === 'boolean' &&
        typeof second === 'boolean'
    ) {

        return Number(first) - Number(second);

    }

    return String(first ?? '').localeCompare(

        String(second ?? ''),

        undefined,

        {
            numeric: true,
            sensitivity: 'base',
        },

    );

}


/**
 * Sorts records without modifying
 * the original collection.
 *
 * Missing values always appear last.
 */
export function sortMockRecords<T>(
    records: readonly T[],
    selector: (record: T) => MockSortValue,
    direction: 'asc' | 'desc' = 'desc',
): T[] {

    return [...records].sort(
        (first, second) => {

            const a = selector(first);

            const b = selector(second);

            if (a == null && b == null) {

                return 0;

            }

            if (a == null) {

                return 1;

            }

            if (b == null) {

                return -1;

            }

            const comparison =
                compareMockValues(a, b);

            return direction === 'asc'

                ? comparison

                : -comparison;

        },
    );

}


/**
 * Validates and applies zero-based pagination.
 */
export function paginateMockRecords<T>(
    records: readonly T[],
    page: number = PAGINATION_DEFAULTS.PAGE,
    size: number = PAGINATION_DEFAULTS.SIZE,
): PaginatedData<T> {

    if (

        !Number.isSafeInteger(page) ||

        page < 0 ||

        !Number.isSafeInteger(size) ||

        size < 1 ||

        size > PAGINATION_DEFAULTS.MAX_SIZE ||

        !Number.isSafeInteger(page * size)

    ) {

        throw new MockDatabaseError(

            API_ERROR_CODES.VALIDATION_ERROR,

            'Invalid pagination parameters.',

            400,

        );

    }

    const totalElements = records.length;

    const totalPages = Math.ceil(
        totalElements / size,
    );

    const start = page * size;

    const items = records.slice(
        start,
        start + size,
    );

    const pagination: PaginationMetadata = {

        page,

        size,

        totalElements,

        totalPages,

        numberOfElements: items.length,

        first: page === 0,

        last:
            totalPages === 0 ||
            page >= totalPages - 1,

        hasNext:
            page + 1 < totalPages,

        hasPrevious:
            page > 0 && totalPages > 0,

    };

    return {

        items,

        pagination,

    };

}


/**
 * Executes a complete collection query.
 *
 * Order:
 * filter -> search -> sort -> paginate
 */
export function queryMockRecords<T>(
    records: readonly T[],
    options: MockQueryOptions<T> = {},
): PaginatedData<T> {

    let result = [...records];

    if (options.filter) {

        result = result.filter(
            options.filter,
        );

    }

    if (options.search?.trim()) {

        const search = options.search;

        const fields =
            options.searchFields ?? [];

        result = result.filter(record =>
            matchesMockSearch(
                record,
                search,
                fields,
            ),
        );

    }

    if (options.sortBy) {

        result = sortMockRecords(

            result,

            options.sortBy,

            options.sortDirection ??
            PAGINATION_DEFAULTS.SORT_DIRECTION,

        );

    }

    return paginateMockRecords(

        result,

        options.page,

        options.size,

    );

}