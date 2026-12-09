/**
 * FoodBridge API Response Utilities
 *
 * Task: FE-005.12
 */

import type {
    ApiSuccessResponse,
} from '../../models';


/**
 * Indicates that an API response does not
 * follow the expected FoodBridge contract.
 *
 * Full error normalization will be added
 * during FE-005.13.
 */
export class ApiResponseContractError extends Error {

    constructor(
        message: string,
    ) {

        super(message);

        this.name =
            'ApiResponseContractError';

    }

}


/**
 * Validates the common API envelope.
 *
 * This validates the envelope structure,
 * not every property of the domain payload.
 */
export function validateApiSuccessResponse<T>(
    response: unknown,
): ApiSuccessResponse<T> {

    if (

        response === null ||

        typeof response !== 'object' ||

        Array.isArray(response)

    ) {

        throw new ApiResponseContractError(
            'The API returned an invalid response envelope.',
        );

    }


    const value =
        response as Record<string, unknown>;


    if (value['success'] !== true) {

        throw new ApiResponseContractError(
            'The API did not return a successful response envelope.',
        );

    }


    if (

        typeof value['message'] !== 'string' ||

        typeof value['timestamp'] !== 'string' ||

        !Number.isFinite(
            Date.parse(value['timestamp']),
        ) ||

        !Object.prototype.hasOwnProperty.call(
            value,
            'data',
        ) ||

        value['data'] === undefined

    ) {

        throw new ApiResponseContractError(
            'The API success response is missing required fields.',
        );

    }


    if (

        value['requestId'] !== undefined &&

        typeof value['requestId'] !== 'string'

    ) {

        throw new ApiResponseContractError(
            'The API returned an invalid request identifier.',
        );

    }


    if (

        value['path'] !== undefined &&

        typeof value['path'] !== 'string'

    ) {

        throw new ApiResponseContractError(
            'The API returned an invalid response path.',
        );

    }


    return value as unknown as
        ApiSuccessResponse<T>;

}


/**
 * Returns the domain payload from
 * a validated success envelope.
 */
export function unwrapApiResponse<T>(
    response: unknown,
): T {

    return validateApiSuccessResponse<T>(
        response,
    ).data;

}