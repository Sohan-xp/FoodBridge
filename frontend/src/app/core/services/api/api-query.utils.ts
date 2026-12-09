/**
 * FoodBridge API Query Utilities
 *
 * Task: FE-005.12
 */

import {
    HttpParams,
} from '@angular/common/http';

import type {
    ApiQueryParams,
    ApiQueryPrimitive,
} from './api-request.model';


function serializeQueryValue(
    value: ApiQueryPrimitive,
): string {

    if (value instanceof Date) {

        if (!Number.isFinite(
            value.getTime(),
        )) {

            throw new Error(
                'Invalid date query parameter.',
            );

        }

        return value.toISOString();

    }


    if (typeof value === 'number') {

        if (!Number.isFinite(value)) {

            throw new Error(
                'Invalid numeric query parameter.',
            );

        }

        return String(value);

    }


    if (

        typeof value === 'string' ||

        typeof value === 'boolean'

    ) {

        return String(value);

    }


    throw new Error(
        'Unsupported query parameter value.',
    );

}


/**
 * Converts object-based filters into HttpParams.
 *
 * Existing HttpParams instances are preserved.
 */
export function buildApiQueryParams(
    params?: ApiQueryParams | HttpParams,
): HttpParams {

    if (params instanceof HttpParams) {

        return params;

    }


    let result = new HttpParams();


    if (!params) {

        return result;

    }


    for (const [key, value] of Object.entries(
        params,
    )) {

        if (!key.trim()) {

            throw new Error(
                'Query parameter names cannot be empty.',
            );

        }


        if (

            value === undefined ||

            value === null

        ) {

            continue;

        }


        if (Array.isArray(value)) {

            for (const item of value) {

                result = result.append(

                    key,

                    serializeQueryValue(item),

                );

            }

            continue;

        }


        result = result.append(

            key,

            serializeQueryValue(
                value as ApiQueryPrimitive,
            ),

        );

    }


    return result;

}