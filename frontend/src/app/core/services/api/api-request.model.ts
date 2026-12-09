/**
 * FoodBridge API Request Models
 *
 * Task: FE-005.12
 */

import type {
    HttpHeaders,
    HttpParams,
} from '@angular/common/http';


/**
 * Supported individual query parameter values.
 */
export type ApiQueryPrimitive =

    | string

    | number

    | boolean

    | Date;


/**
 * Query parameters may contain repeated values.
 *
 * Null and undefined values are omitted.
 */
export type ApiQueryValue =

    | ApiQueryPrimitive

    | readonly ApiQueryPrimitive[]

    | null

    | undefined;


/**
 * Object-based query parameter configuration.
 */
export type ApiQueryParams =
    Readonly<Record<string, ApiQueryValue>>;


/**
 * Supported request header configuration.
 */
export type ApiRequestHeaders =

    | HttpHeaders

    | Record<string, string | string[]>;


/**
 * Shared API request options.
 */
export interface ApiRequestOptions {

    readonly params?:
    ApiQueryParams | HttpParams;

    readonly headers?:
    ApiRequestHeaders;

    readonly skipAuth?:
    boolean;

    readonly withCredentials?:
    boolean;

    readonly timeoutMs?:
    number;

}