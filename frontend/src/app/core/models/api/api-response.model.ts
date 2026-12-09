/**
 * FoodBridge API Response Contracts
 *
 * Task: FE-005.01
 *
 * Defines standardized API response structures
 * shared by the mock and future real backend.
 */

import type {
    ApiError,
} from './api-error.model';

import type {
    PaginatedData,
} from './pagination.model';


/**
 * Common response metadata.
 */
export interface ApiResponseMetadata {

    readonly timestamp: string;

    readonly requestId?: string;

    readonly path?: string;

}


/**
 * Standard successful API response.
 *
 * T represents the expected response data type.
 */
export interface ApiSuccessResponse<T>
    extends ApiResponseMetadata {

    readonly success: true;

    readonly message: string;

    readonly data: T;

}


/**
 * Standard failed API response.
 */
export interface ApiErrorResponse
    extends ApiResponseMetadata {

    readonly success: false;

    readonly message: string;

    readonly data: null;

    readonly error: ApiError;

}


/**
 * Generic API response.
 *
 * The success property acts as a discriminator,
 * allowing TypeScript to identify whether the
 * response contains valid data or an error.
 */
export type ApiResponse<T> =
    | ApiSuccessResponse<T>
    | ApiErrorResponse;


/**
 * Standard successful paginated API response.
 */
export type ApiPaginatedSuccessResponse<T> =
    ApiSuccessResponse<PaginatedData<T>>;


/**
 * Generic paginated API response.
 */
export type ApiPaginatedResponse<T> =
    ApiResponse<PaginatedData<T>>;


/**
 * API response for operations that succeed
 * without returning a data payload.
 *
 * Example: account logout.
 */
export type ApiEmptyResponse =
    ApiResponse<null>;


/**
 * Type guard for successful API responses.
 */
export function isApiSuccess<T>(
    response: ApiResponse<T>,
): response is ApiSuccessResponse<T> {

    return response.success === true;

}


/**
 * Type guard for failed API responses.
 */
export function isApiError<T>(
    response: ApiResponse<T>,
): response is ApiErrorResponse {

    return response.success === false;

}