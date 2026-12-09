/**
 * FoodBridge Centralized API Service
 *
 * Task: FE-005.12
 * Updated: FE-005.13
 */

import {
    Injectable,
    inject,
} from '@angular/core';

import {
    HttpClient,
    HttpContext,
    HttpHeaders,
} from '@angular/common/http';

import {
    defer,
    map,
    timeout,
    catchError,
    throwError,
} from 'rxjs';

import type {
    Observable,
} from 'rxjs';

import {
    AppConfigService,
} from '../../config/app-config.service';

import type {
    ApiSuccessResponse,
    PaginatedData,
} from '../../models';

import {
    ErrorHandlerService,
} from '../error/error-handler.service';

import type {
    ApiRequestOptions,
} from './api-request.model';

import {
    API_SKIP_AUTH,
} from './api-context.tokens';

import {
    normalizeApiEndpoint,
    isFoodBridgeApiUrl,
} from './api-url.utils';

import {
    buildApiQueryParams,
} from './api-query.utils';

import {
    validateApiSuccessResponse,
    ApiResponseContractError,
} from './api-response.utils';


export type ApiHttpMethod =

    | 'GET'

    | 'POST'

    | 'PUT'

    | 'PATCH'

    | 'DELETE';


@Injectable({
    providedIn: 'root',
})
export class ApiService {

    private readonly http =
        inject(HttpClient);

    private readonly config =
        inject(AppConfigService);

    private readonly errorHandler =
        inject(ErrorHandlerService);


    // ==========================================
    // GET REQUESTS
    // ==========================================

    get<T>(
        endpoint: string,
        options: ApiRequestOptions = {},
    ): Observable<T> {

        return this.request<T>(

            'GET',

            endpoint,

            undefined,

            options,

        );

    }


    /**
     * Returns the complete success envelope.
     */
    getResponse<T>(
        endpoint: string,
        options: ApiRequestOptions = {},
    ): Observable<ApiSuccessResponse<T>> {

        return this.requestResponse<T>(

            'GET',

            endpoint,

            undefined,

            options,

        );

    }


    /**
     * Retrieves a paginated collection.
     */
    getPaginated<T>(
        endpoint: string,
        options: ApiRequestOptions = {},
    ): Observable<PaginatedData<T>> {

        return this.get<PaginatedData<T>>(

            endpoint,

            options,

        );

    }


    // ==========================================
    // POST REQUESTS
    // ==========================================

    post<T, TBody = unknown>(
        endpoint: string,
        body: TBody,
        options: ApiRequestOptions = {},
    ): Observable<T> {

        return this.request<T>(

            'POST',

            endpoint,

            body,

            options,

        );

    }


    postResponse<T, TBody = unknown>(
        endpoint: string,
        body: TBody,
        options: ApiRequestOptions = {},
    ): Observable<ApiSuccessResponse<T>> {

        return this.requestResponse<T>(

            'POST',

            endpoint,

            body,

            options,

        );

    }


    // ==========================================
    // PUT REQUESTS
    // ==========================================

    put<T, TBody = unknown>(
        endpoint: string,
        body: TBody,
        options: ApiRequestOptions = {},
    ): Observable<T> {

        return this.request<T>(

            'PUT',

            endpoint,

            body,

            options,

        );

    }


    // ==========================================
    // PATCH REQUESTS
    // ==========================================

    patch<T, TBody = unknown>(
        endpoint: string,
        body: TBody,
        options: ApiRequestOptions = {},
    ): Observable<T> {

        return this.request<T>(

            'PATCH',

            endpoint,

            body,

            options,

        );

    }


    // ==========================================
    // DELETE REQUESTS
    // ==========================================

    delete<T = null>(
        endpoint: string,
        options: ApiRequestOptions = {},
    ): Observable<T> {

        return this.request<T>(

            'DELETE',

            endpoint,

            undefined,

            options,

        );

    }


    /**
     * Dedicated support for HTTP 204 responses.
     */
    deleteNoContent(
        endpoint: string,
        options: ApiRequestOptions = {},
    ): Observable<void> {

        return defer(() => {

            const url =
                this.buildUrl(endpoint);

            const requestOptions =
                this.buildHttpOptions(options);

            const timeoutMs =
                this.resolveTimeout(options);


            return this.http.delete(

                url,

                {

                    ...requestOptions,

                    observe: 'response',

                    responseType: 'text',

                },

            ).pipe(

                timeout({

                    first: timeoutMs,

                }),

                map(response => {

                    if (response.status !== 204) {

                        throw new ApiResponseContractError(

                            'Expected HTTP 204 No Content.',

                        );

                    }

                    return undefined;

                }),

            );

        }).pipe(

            catchError((error: unknown) =>

                this.handleRequestError(

                    error,

                    'DELETE',

                ),

            ),

        );

    }


    // ==========================================
    // MULTIPART REQUESTS
    // ==========================================

    upload<T>(
        endpoint: string,
        formData: FormData,
        options: ApiRequestOptions = {},
    ): Observable<T> {

        return this.post<T, FormData>(

            endpoint,

            formData,

            options,

        );

    }


    // ==========================================
    // GENERIC REQUEST METHODS
    // ==========================================

    /**
     * Returns only the domain data payload.
     */
    request<T>(
        method: ApiHttpMethod,
        endpoint: string,
        body?: unknown,
        options: ApiRequestOptions = {},
    ): Observable<T> {

        return this.requestResponse<T>(

            method,

            endpoint,

            body,

            options,

        ).pipe(

            map(response =>
                response.data,
            ),

        );

    }


    /**
     * Returns a validated success envelope.
     *
     * All request preparation and response
     * validation errors are normalized.
     */
    requestResponse<T>(
        method: ApiHttpMethod,
        endpoint: string,
        body?: unknown,
        options: ApiRequestOptions = {},
    ): Observable<ApiSuccessResponse<T>> {

        return defer(() => {

            const url =
                this.buildUrl(endpoint);

            const requestOptions =
                this.buildHttpOptions(options);

            const timeoutMs =
                this.resolveTimeout(options);

            let headers =
                requestOptions.headers;


            /**
             * Let the browser generate the
             * multipart Content-Type boundary.
             */
            if (body instanceof FormData) {

                headers = headers.delete(
                    'Content-Type',
                );

            }


            return this.http.request<unknown>(

                method,

                url,

                {

                    ...requestOptions,

                    headers,

                    body:
                        body ?? null,

                    observe: 'body',

                    responseType: 'json',

                },

            ).pipe(

                timeout({

                    first: timeoutMs,

                }),

                map(response =>

                    validateApiSuccessResponse<T>(
                        response,
                    ),

                ),

            );

        }).pipe(

            catchError((error: unknown) =>

                this.handleRequestError(

                    error,

                    method,

                ),

            ),

        );

    }


    // ==========================================
    // REQUEST CONSTRUCTION
    // ==========================================

    private buildUrl(
        endpoint: string,
    ): string {

        const normalized =
            normalizeApiEndpoint(endpoint);

        const url =
            this.config.getApiUrl(normalized);


        if (!isFoodBridgeApiUrl(

            url,

            this.config.apiBaseUrl,

            window.location.origin,

        )) {

            throw new Error(

                'The requested URL is outside the configured FoodBridge API.',

            );

        }

        return url;

    }


    private buildHttpOptions(
        options: ApiRequestOptions,
    ) {

        const context =
            new HttpContext().set(

                API_SKIP_AUTH,

                options.skipAuth ?? false,

            );

        const headers =
            this.resolveHeaders(
                options.headers,
            );

        return {

            context,

            headers,

            params:
                buildApiQueryParams(
                    options.params,
                ),

            withCredentials:
                options.withCredentials ?? false,

        };

    }


    private resolveHeaders(
        headers?: ApiRequestOptions['headers'],
    ): HttpHeaders {

        return headers instanceof HttpHeaders

            ? headers

            : new HttpHeaders(headers ?? {});

    }


    private resolveTimeout(
        options: ApiRequestOptions,
    ): number {

        const value =

            options.timeoutMs ??

            this.config.apiTimeout;


        if (

            !Number.isSafeInteger(value) ||

            value <= 0

        ) {

            throw new Error(

                'API timeout must be a positive integer.',

            );

        }

        return value;

    }


    // ==========================================
    // CENTRALIZED ERROR HANDLING
    // ==========================================

    private handleRequestError(
        error: unknown,
        method: ApiHttpMethod,
    ): Observable<never> {

        const normalized =
            this.errorHandler.handle(

                error,

                { method },

            );

        return throwError(
            () => normalized,
        );

    }

}