/**
 * FoodBridge Mock Database Error
 *
 * Task: FE-005.09
 */

import type {
    ApiError,
    ApiErrorCode,
    FieldValidationError,
} from '../../core/models';


export class MockDatabaseError extends Error {

    constructor(
        public readonly code: ApiErrorCode,
        message: string,
        public readonly status: number = 400,
        public readonly fieldErrors?:
            readonly FieldValidationError[],
    ) {

        super(message);

        this.name = 'MockDatabaseError';

    }


    toApiError(): ApiError {

        return {

            code: this.code,

            message: this.message,

            status: this.status,

            ...(this.fieldErrors
                ? {
                    fieldErrors: this.fieldErrors,
                }
                : {}),

        };

    }

}


export function isMockDatabaseError(
    error: unknown,
): error is MockDatabaseError {

    return error instanceof MockDatabaseError;

}