/**
 * FoodBridge Application Error Model
 *
 * Task: FE-005.13
 */

import type {
    FieldValidationError,
} from '../api';


export const APP_ERROR_CATEGORIES = {

    NETWORK: 'NETWORK',

    TIMEOUT: 'TIMEOUT',

    AUTHENTICATION: 'AUTHENTICATION',

    AUTHORIZATION: 'AUTHORIZATION',

    VALIDATION: 'VALIDATION',

    NOT_FOUND: 'NOT_FOUND',

    CONFLICT: 'CONFLICT',

    RATE_LIMIT: 'RATE_LIMIT',

    SERVER: 'SERVER',

    CONTRACT: 'CONTRACT',

    CLIENT: 'CLIENT',

    UNKNOWN: 'UNKNOWN',

} as const;


export type AppErrorCategory =

    typeof APP_ERROR_CATEGORIES[
    keyof typeof APP_ERROR_CATEGORIES
    ];


/**
 * Recommended recovery behaviour.
 *
 * These values are advisory and must not
 * automatically execute a recovery action.
 */
export type AppErrorRecovery =

    | 'NONE'

    | 'CHECK_CONNECTION'

    | 'RETRY_READ'

    | 'REAUTHENTICATE'

    | 'REFRESH_SESSION'

    | 'CORRECT_INPUT'

    | 'RELOAD_RESOURCE'

    | 'RECONCILE_OPERATION'

    | 'COMPLETE_VERIFICATION'

    | 'WAIT_AND_RETRY'

    | 'CONTACT_SUPPORT';


export interface AppErrorDetails {

    readonly code: string;

    readonly category: AppErrorCategory;

    readonly message: string;

    readonly status: number | null;

    readonly recovery: AppErrorRecovery;

    readonly fieldErrors?:
    readonly FieldValidationError[];

    readonly requestId?: string;

    readonly timestamp?: string;

    readonly method?: string;

    readonly retryAfterSeconds?: number;

    readonly operationOutcomeUnknown: boolean;

}


/**
 * Standardized error emitted by
 * FoodBridge API infrastructure.
 */
export class AppError
    extends Error
    implements AppErrorDetails {

    readonly code: string;

    readonly category: AppErrorCategory;

    readonly status: number | null;

    readonly recovery: AppErrorRecovery;

    readonly fieldErrors:
        readonly FieldValidationError[];

    readonly requestId: string | undefined;

    readonly timestamp: string | undefined;

    readonly method: string | undefined;

    readonly retryAfterSeconds:
        number | undefined;

    readonly operationOutcomeUnknown: boolean;


    constructor(
        details: AppErrorDetails,
    ) {

        super(details.message);

        this.name = 'AppError';

        this.code = details.code;

        this.category = details.category;

        this.status = details.status;

        this.recovery = details.recovery;

        this.fieldErrors = Object.freeze(

            (details.fieldErrors ?? []).map(
                fieldError => Object.freeze({
                    ...fieldError,
                }),
            ),

        );

        this.requestId = details.requestId;

        this.timestamp = details.timestamp;

        this.method = details.method;

        this.retryAfterSeconds =
            details.retryAfterSeconds;

        this.operationOutcomeUnknown =
            details.operationOutcomeUnknown;

    }

}


export function isAppError(
    error: unknown,
): error is AppError {

    return error instanceof AppError;

}