/**
 * FoodBridge Mock HTTP Response Utilities
 *
 * Task: FE-005.11
 */

import {
    HttpErrorResponse,
    HttpHeaders,
    HttpResponse,
} from '@angular/common/http';

import type {
    ApiSuccessResponse,
    ApiErrorResponse,
    ApiError,
} from '../../core/models';

import {
    API_ERROR_CODES,
} from '../../core/models';

import {
    isMockDatabaseError,
} from '../services';

import {
    MOCK_API_CONFIG,
} from './mock-api.config';

import type {
    MockApiRequestContext,
    MockApiResult,
} from './mock-api.types';


const HTTP_STATUS_TEXT:
    Readonly<Record<number, string>> = {

    200: 'OK',

    201: 'Created',

    400: 'Bad Request',

    401: 'Unauthorized',

    403: 'Forbidden',

    404: 'Not Found',

    405: 'Method Not Allowed',

    409: 'Conflict',

    410: 'Gone',

    422: 'Unprocessable Entity',

    429: 'Too Many Requests',

    500: 'Internal Server Error',

    501: 'Not Implemented',

    503: 'Service Unavailable',

};


function createHeaders(
    context: MockApiRequestContext,
): HttpHeaders {

    return new HttpHeaders({

        'Content-Type': 'application/json',

        'Cache-Control':
            MOCK_API_CONFIG.CACHE_CONTROL,

        [MOCK_API_CONFIG.REQUEST_ID_HEADER]:
            context.requestId,

    });

}


export function createMockSuccessResponse<T>(
    context: MockApiRequestContext,
    result: MockApiResult<T>,
): HttpResponse<ApiSuccessResponse<T>> {

    const body: ApiSuccessResponse<T> = {

        success: true,

        message: result.message,

        data: result.data,

        timestamp:
            new Date().toISOString(),

        requestId:
            context.requestId,

        path:
            context.originalPath,

    };

    return new HttpResponse({

        body,

        status:
            result.status,

        statusText:
            HTTP_STATUS_TEXT[result.status] ??
            'OK',

        headers:
            createHeaders(context),

        url:
            context.request.urlWithParams,

    });

}


export function createMockErrorResponse(
    context: MockApiRequestContext,
    error: unknown,
): HttpErrorResponse {

    const apiError: ApiError =
        isMockDatabaseError(error)

            ? error.toApiError()

            : {

                code:
                    API_ERROR_CODES.INTERNAL_SERVER_ERROR,

                message:
                    'An unexpected mock API error occurred.',

                status: 500,

            };

    const body: ApiErrorResponse = {

        success: false,

        message:
            apiError.message,

        data: null,

        error:
            apiError,

        timestamp:
            new Date().toISOString(),

        requestId:
            context.requestId,

        path:
            context.originalPath,

    };

    return new HttpErrorResponse({

        error: body,

        status:
            apiError.status,

        statusText:
            HTTP_STATUS_TEXT[apiError.status] ??
            'Request Failed',

        headers:
            createHeaders(context),

        url:
            context.request.urlWithParams,

    });

}