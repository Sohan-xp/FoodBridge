/**
 * FoodBridge Mock HTTP Request Utilities
 *
 * Task: FE-005.11
 */

import type {
    HttpRequest,
} from '@angular/common/http';

import type {
    Quantity,
    TimeWindow,
    SortDirection,
} from '../../core/models';

import {
    API_ERROR_CODES,
    PAGINATION_DEFAULTS,
    isPositiveQuantity,
    isValidDateTimeRange,
} from '../../core/models';

import {
    MockDatabaseError,
    createMockResourceId,
} from '../services';

import {
    MOCK_API_CONFIG,
} from './mock-api.config';

import type {
    MockApiRequestContext,
} from './mock-api.types';


export type MockRequestBody =
    Record<string, unknown>;


export interface MockPaginationQuery {

    readonly page: number;

    readonly size: number;

    readonly search: string;

    readonly sortDirection: SortDirection;

}


/**
 * Matches only the configured API namespace.
 *
 * Does not intercept unrelated external URLs
 * or similarly named paths.
 */
export function createMockRequestContext(
    request: HttpRequest<unknown>,
    apiBaseUrl: string,
): MockApiRequestContext | undefined {

    const origin = window.location.origin;

    const base = new URL(
        apiBaseUrl,
        origin,
    );

    const target = new URL(
        request.urlWithParams,
        origin,
    );

    if (target.origin !== base.origin) {

        return undefined;

    }

    const basePath =
        base.pathname.replace(/\/+$/, '');

    const targetPath =
        target.pathname.replace(/\/+$/, '');

    if (!basePath) {

        return undefined;

    }

    if (

        targetPath !== basePath &&

        !targetPath.startsWith(
            `${basePath}/`,
        )

    ) {

        return undefined;

    }

    return {

        request,

        requestId:
            createMockResourceId('HTTP'),

        method:
            request.method.toUpperCase(),

        path:
            targetPath.slice(basePath.length) || '/',

        originalPath:
            target.pathname,

        timestamp:
            new Date().toISOString(),

    };

}


export function validationError(
    message: string,
): never {

    throw new MockDatabaseError(

        API_ERROR_CODES.VALIDATION_ERROR,

        message,

        400,

    );

}


export function readMockBody(
    context: MockApiRequestContext,
): MockRequestBody {

    const body = context.request.body;

    if (

        body === null ||

        typeof body !== 'object' ||

        Array.isArray(body) ||

        Object.getPrototypeOf(body) !== Object.prototype

    ) {

        return validationError(
            'A JSON object request body is required.',
        );

    }

    return body as MockRequestBody;

}


export function readRequiredString(
    body: MockRequestBody,
    key: string,
    maxLength: number =
        MOCK_API_CONFIG.MAX_REQUEST_BODY_TEXT_LENGTH,
    trim: boolean = true,
): string {

    const raw = body[key];

    if (typeof raw !== 'string') {

        return validationError(
            `${key} must be a string.`,
        );

    }

    const value = trim
        ? raw.trim()
        : raw;

    if (

        !value.trim() ||

        value.length > maxLength

    ) {

        return validationError(
            `${key} is missing or invalid.`,
        );

    }

    return value;

}


export function readOptionalString(
    body: MockRequestBody,
    key: string,
    maxLength: number =
        MOCK_API_CONFIG.MAX_REQUEST_BODY_TEXT_LENGTH,
): string | undefined {

    if (body[key] === undefined) {

        return undefined;

    }

    return readRequiredString(
        body,
        key,
        maxLength,
    );

}


export function readVersion(
    body: MockRequestBody,
    key: string = 'version',
): number {

    const value = body[key];

    if (

        typeof value !== 'number' ||

        !Number.isSafeInteger(value) ||

        value < 1

    ) {

        return validationError(
            `${key} must be a positive integer.`,
        );

    }

    return value;

}


export function readQuantity(
    body: MockRequestBody,
    key: string,
): Quantity {

    const raw = body[key];

    if (

        raw === null ||

        typeof raw !== 'object' ||

        Array.isArray(raw)

    ) {

        return validationError(
            `${key} must contain a value and unit.`,
        );

    }

    const item =
        raw as Record<string, unknown>;

    if (

        typeof item['value'] !== 'number' ||

        typeof item['unit'] !== 'string'

    ) {

        return validationError(
            `${key} contains invalid quantity fields.`,
        );

    }

    const quantity = {

        value: item['value'],

        unit: item['unit'],

    } as Quantity;

    if (!isPositiveQuantity(quantity)) {

        return validationError(
            `${key} must contain a valid positive quantity.`,
        );

    }

    return quantity;

}


export function readOptionalTimeWindow(
    body: MockRequestBody,
    key: string,
): TimeWindow | undefined {

    if (body[key] === undefined) {

        return undefined;

    }

    const raw = body[key];

    if (

        raw === null ||

        typeof raw !== 'object' ||

        Array.isArray(raw)

    ) {

        return validationError(
            `${key} must be a valid time window.`,
        );

    }

    const value =
        raw as MockRequestBody;

    const timeZone =
        readOptionalString(
            value,
            'timeZone',
            100,
        );

    const window: TimeWindow = {

        startsAt:
            readRequiredString(
                value,
                'startsAt',
                100,
            ),

        endsAt:
            readRequiredString(
                value,
                'endsAt',
                100,
            ),

        ...(timeZone !== undefined
            ? { timeZone }
            : {}),

    };

    if (!isValidDateTimeRange(window)) {

        return validationError(
            `${key} contains an invalid date range.`,
        );

    }

    return window;

}


/**
 * Reads query parameters supplied through
 * either HttpParams or a URL query string.
 */
export function readQuery(
    context: MockApiRequestContext,
    key: string,
): string | undefined {

    const url = new URL(

        context.request.urlWithParams,

        window.location.origin,

    );

    return url.searchParams.get(key) ??
        undefined;

}


export function readNumericQuery(
    context: MockApiRequestContext,
    key: string,
    defaultValue?: number,
): number {

    const raw = readQuery(context, key);

    if (raw === undefined) {

        if (defaultValue !== undefined) {

            return defaultValue;

        }

        return validationError(
            `${key} is required.`,
        );

    }

    if (!raw.trim()) {

        return validationError(
            `${key} must be numeric.`,
        );

    }

    const value = Number(raw);

    if (!Number.isFinite(value)) {

        return validationError(
            `${key} must be numeric.`,
        );

    }

    return value;

}


export function readBooleanQuery(
    context: MockApiRequestContext,
    key: string,
    defaultValue: boolean = false,
): boolean {

    const value = readQuery(context, key);

    if (value === undefined) {

        return defaultValue;

    }

    if (value === 'true') {

        return true;

    }

    if (value === 'false') {

        return false;

    }

    return validationError(
        `${key} must be true or false.`,
    );

}


export function readPaginationQuery(
    context: MockApiRequestContext,
): MockPaginationQuery {

    const page = readNumericQuery(

        context,

        'page',

        PAGINATION_DEFAULTS.PAGE,

    );

    const size = readNumericQuery(

        context,

        'size',

        PAGINATION_DEFAULTS.SIZE,

    );

    const search =
        readQuery(context, 'search')?.trim() ?? '';

    const direction =
        readQuery(context, 'sortDirection') ??
        PAGINATION_DEFAULTS.SORT_DIRECTION;

    if (

        !Number.isSafeInteger(page) ||

        page < 0 ||

        !Number.isSafeInteger(size) ||

        size < 1 ||

        size > PAGINATION_DEFAULTS.MAX_SIZE

    ) {

        return validationError(
            'Invalid pagination parameters.',
        );

    }

    if (
        search.length >
        MOCK_API_CONFIG.MAX_SEARCH_LENGTH
    ) {

        return validationError(
            'Search text is too long.',
        );

    }

    if (

        direction !== 'asc' &&

        direction !== 'desc'

    ) {

        return validationError(
            'Invalid sort direction.',
        );

    }

    return {

        page,

        size,

        search,

        sortDirection: direction,

    };

}


export function decodeResourceId(
    encoded: string,
): string {

    let id: string;

    try {

        id = decodeURIComponent(encoded);

    } catch {

        return validationError(
            'Invalid resource identifier.',
        );

    }

    if (

        !id.trim() ||

        id === '.' ||

        id === '..' ||

        id.includes('/') ||

        id.length > 200

    ) {

        return validationError(
            'Invalid resource identifier.',
        );

    }

    return id;

}


export function methodNotAllowed(
    allowedMethods: readonly string[],
): never {

    throw new MockDatabaseError(

        API_ERROR_CODES.METHOD_NOT_ALLOWED,

        `Allowed methods: ${allowedMethods.join(', ')}.`,

        405,

    );

}