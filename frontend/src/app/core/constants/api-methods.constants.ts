/**
 * FoodBridge HTTP Method Constants
 *
 * Task: FE-005.02
 *
 * Defines standardized HTTP request methods
 * used by the API services and Mock API infrastructure.
 */

export const API_METHODS = {

    GET: 'GET',

    POST: 'POST',

    PUT: 'PUT',

    PATCH: 'PATCH',

    DELETE: 'DELETE',

    HEAD: 'HEAD',

    OPTIONS: 'OPTIONS',

} as const;


/**
 * Supported HTTP request methods.
 */
export type ApiMethod =
    typeof API_METHODS[keyof typeof API_METHODS];