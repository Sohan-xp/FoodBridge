/**
 * FoodBridge Error Normalizer
 *
 * Task: FE-005.13
 */

import {
    HttpErrorResponse,
} from '@angular/common/http';

import {
    TimeoutError,
} from 'rxjs';

import {
    API_ERROR_CODES,
} from '../../models/api';

import type {
    FieldValidationError,
} from '../../models/api';

import {
    AppError,
    isAppError,
} from '../../models/error';

import type {
    AppErrorCategory,
    AppErrorRecovery,
} from '../../models/error';

import {
    CLIENT_ERROR_CODES,
    ERROR_MESSAGES,
    DEFAULT_ERROR_MESSAGES,
} from '../../constants/error-messages.constants';

import {
    ApiResponseContractError,
} from '../api/api-response.utils';


export interface ErrorNormalizationContext {

    readonly method?: string;

}


interface ExtractedApiError {

    readonly code: string;

    readonly fieldErrors:
    readonly FieldValidationError[];

    readonly requestId?: string;

    readonly timestamp?: string;

}


const AUTHENTICATION_CODES =
    new Set<string>([

        API_ERROR_CODES.UNAUTHENTICATED,

        API_ERROR_CODES.INVALID_CREDENTIALS,

        API_ERROR_CODES.TOKEN_EXPIRED,

        API_ERROR_CODES.INVALID_TOKEN,

    ]);


const AUTHORIZATION_CODES =
    new Set<string>([

        API_ERROR_CODES.ACCESS_DENIED,

        API_ERROR_CODES.ROLE_NOT_ALLOWED,

        API_ERROR_CODES.RESOURCE_ACCESS_DENIED,

        API_ERROR_CODES.NGO_NOT_VERIFIED,

        API_ERROR_CODES.ACCOUNT_DISABLED,

        API_ERROR_CODES.EMAIL_NOT_VERIFIED,

    ]);


const VALIDATION_CODES =
    new Set<string>([

        API_ERROR_CODES.BAD_REQUEST,

        API_ERROR_CODES.INVALID_REQUEST,

        API_ERROR_CODES.VALIDATION_ERROR,

        API_ERROR_CODES.INVALID_PICKUP_QUANTITY,

        API_ERROR_CODES.INVALID_INSPECTION_QUANTITY,

        API_ERROR_CODES.INVALID_RECEIPT_QUANTITY,

        API_ERROR_CODES.INVALID_DISTRIBUTION_QUANTITY,

        API_ERROR_CODES.INVALID_BENEFICIARY_STATISTICS,

        API_ERROR_CODES.EVIDENCE_PRIVACY_VIOLATION,

        API_ERROR_CODES.INVALID_OTP,

    ]);


const CONFLICT_CODES =
    new Set<string>([

        API_ERROR_CODES.CONFLICT,

        API_ERROR_CODES.VERSION_CONFLICT,

        API_ERROR_CODES.INSUFFICIENT_QUANTITY,

        API_ERROR_CODES.INVALID_APPROVAL_QUANTITY,

        API_ERROR_CODES.DUPLICATE_REQUEST,

        API_ERROR_CODES.REQUEST_ALREADY_PROCESSED,

        API_ERROR_CODES.INVALID_STATUS_TRANSITION,

        API_ERROR_CODES.INVALID_ALLOCATION_STATUS,

        API_ERROR_CODES.INVALID_RELEASE_QUANTITY,

        API_ERROR_CODES.PICKUP_CAPACITY_EXCEEDED,

        API_ERROR_CODES.PICKUP_SCHEDULE_CONFLICT,

        API_ERROR_CODES.INSUFFICIENT_RECEIPT_INVENTORY,

        API_ERROR_CODES.DISTRIBUTION_QUANTITY_EXCEEDED,

        API_ERROR_CODES.IDEMPOTENCY_CONFLICT,

    ]);


/**
 * Safely reads an object without assuming
 * the response follows the API contract.
 */
function asRecord(
    value: unknown,
): Record<string, unknown> | undefined {

    if (

        value === null ||

        typeof value !== 'object' ||

        Array.isArray(value)

    ) {

        return undefined;

    }

    return value as Record<string, unknown>;

}


function readText(
    value: unknown,
    maxLength: number = 200,
): string | undefined {

    if (typeof value !== 'string') {

        return undefined;

    }

    const text = value.trim();

    return text && text.length <= maxLength

        ? text

        : undefined;

}


function readErrorCode(
    value: unknown,
): string | undefined {

    const code = readText(value, 100);

    if (

        !code ||

        !/^[A-Z][A-Z0-9_]*$/.test(code)

    ) {

        return undefined;

    }

    return code;

}


function readRequestId(
    value: unknown,
): string | undefined {

    const id = readText(value, 150);

    if (

        !id ||

        !/^[a-zA-Z0-9._:-]+$/.test(id)

    ) {

        return undefined;

    }

    return id;

}


/**
 * Field-level messages are deliberately
 * mapped to safe validation text.
 *
 * Arbitrary backend exception messages
 * are not copied to the UI.
 */
function readFieldErrors(
    value: unknown,
): FieldValidationError[] {

    if (!Array.isArray(value)) {

        return [];

    }

    const result: FieldValidationError[] = [];

    for (const item of value.slice(0, 100)) {

        const record = asRecord(item);

        if (!record) {

            continue;

        }

        const field = readText(
            record['field'],
            200,
        );

        if (

            !field ||

            !/^[a-zA-Z0-9_.\[\]-]+$/.test(field)

        ) {

            continue;

        }

        const code =
            readErrorCode(record['code']);

        result.push({

            field,

            message:
                getSafeFieldMessage(code),

            ...(code
                ? { code }
                : {}),

        });

    }

    return result;

}


function getSafeFieldMessage(
    code?: string,
): string {

    switch (code) {

        case 'REQUIRED':

        case 'NOT_NULL':

        case 'NOT_BLANK':

            return 'This field is required.';


        case 'INVALID_EMAIL':

        case 'EMAIL':

            return 'Enter a valid email address.';


        case 'MIN_LENGTH':

            return 'This value is too short.';


        case 'MAX_LENGTH':

        case 'SIZE':

            return 'Review the allowed length of this value.';


        case 'INVALID_FORMAT':

        case 'PATTERN':

            return 'Enter a value in the required format.';


        case 'MIN':

        case 'MAX':

        case 'POSITIVE':

        case 'OUT_OF_RANGE':

            return 'Enter a value within the allowed range.';


        default:

            return 'Please review this field.';

    }

}


/**
 * Extracts the existing FE-005.01
 * API error envelope.
 */
function extractApiError(
    value: unknown,
): ExtractedApiError | undefined {

    const envelope = asRecord(value);

    if (

        !envelope ||

        envelope['success'] !== false

    ) {

        return undefined;

    }

    const error = asRecord(
        envelope['error'],
    );

    if (!error) {

        return undefined;

    }

    const code =
        readErrorCode(error['code']);

    if (!code) {

        return undefined;

    }

    const requestId =
        readRequestId(envelope['requestId']);

    const rawTimestamp =
        readText(envelope['timestamp'], 100);

    const timestamp =

        rawTimestamp &&

            Number.isFinite(
                Date.parse(rawTimestamp),
            )

            ? rawTimestamp

            : undefined;

    return {

        code,

        fieldErrors:
            readFieldErrors(error['fieldErrors']),

        ...(requestId
            ? { requestId }
            : {}),

        ...(timestamp
            ? { timestamp }
            : {}),

    };

}


/**
 * Maps HTTP status codes when a backend
 * response does not provide a valid code.
 */
function fallbackErrorCode(
    status: number,
): string {

    switch (status) {

        case 0:

            return API_ERROR_CODES.NETWORK_ERROR;


        case 400:

            return API_ERROR_CODES.BAD_REQUEST;


        case 401:

            return API_ERROR_CODES.UNAUTHENTICATED;


        case 403:

            return API_ERROR_CODES.ACCESS_DENIED;


        case 404:

            return API_ERROR_CODES.RESOURCE_NOT_FOUND;


        case 405:

            return API_ERROR_CODES.METHOD_NOT_ALLOWED;


        case 408:

        case 504:

            return API_ERROR_CODES.REQUEST_TIMEOUT;


        case 409:

            return API_ERROR_CODES.CONFLICT;


        case 422:

            return API_ERROR_CODES.VALIDATION_ERROR;


        case 429:

            return API_ERROR_CODES.RATE_LIMIT_EXCEEDED;


        case 501:

            return API_ERROR_CODES.NOT_IMPLEMENTED;


        case 503:

            return API_ERROR_CODES.SERVICE_UNAVAILABLE;


        default:

            return status >= 500

                ? API_ERROR_CODES.INTERNAL_SERVER_ERROR

                : API_ERROR_CODES.UNKNOWN_ERROR;

    }

}


function classifyError(
    code: string,
    status: number,
): AppErrorCategory {

    // Transport status takes priority over
    // unexpected or inconsistent body codes.

    if (status === 0) {

        return 'NETWORK';

    }

    if (status === 408 || status === 504) {

        return 'TIMEOUT';

    }

    if (status === 429) {

        return 'RATE_LIMIT';

    }

    if (status >= 500) {

        return 'SERVER';

    }

    // Account and authentication errors
    // may use different HTTP statuses.

    if (AUTHENTICATION_CODES.has(code)) {

        return 'AUTHENTICATION';

    }

    if (AUTHORIZATION_CODES.has(code)) {

        return 'AUTHORIZATION';

    }

    if (status === 401) {

        return 'AUTHENTICATION';

    }

    if (status === 403) {

        return 'AUTHORIZATION';

    }

    if (status === 404) {

        return 'NOT_FOUND';

    }

    if (CONFLICT_CODES.has(code)) {

        return 'CONFLICT';

    }

    if (VALIDATION_CODES.has(code)) {

        return 'VALIDATION';

    }

    if (status === 409 || status === 410) {

        return 'CONFLICT';

    }

    if (status === 400 || status === 422) {

        return 'VALIDATION';

    }

    return 'UNKNOWN';

}


/**
 * Determines whether an HTTP method
 * may change backend state.
 */
function isMutation(
    method?: string,
): boolean {

    if (!method) {

        return true;

    }

    return ![

        'GET',

        'HEAD',

        'OPTIONS',

    ].includes(method.toUpperCase());

}


function resolveRecovery(
    code: string,
    category: AppErrorCategory,
    method: string | undefined,
    outcomeUnknown: boolean,
): AppErrorRecovery {

    if (outcomeUnknown) {

        return 'RECONCILE_OPERATION';

    }

    switch (category) {

        case 'NETWORK':

            return 'CHECK_CONNECTION';


        case 'TIMEOUT':

            return 'RETRY_READ';


        case 'AUTHENTICATION':

            if (
                code ===
                API_ERROR_CODES.INVALID_CREDENTIALS
            ) {

                return 'CORRECT_INPUT';

            }

            if (
                code ===
                API_ERROR_CODES.TOKEN_EXPIRED
            ) {

                return 'REFRESH_SESSION';

            }

            return 'REAUTHENTICATE';


        case 'AUTHORIZATION':

            if (

                code ===
                API_ERROR_CODES.NGO_NOT_VERIFIED ||

                code ===
                API_ERROR_CODES.EMAIL_NOT_VERIFIED

            ) {

                return 'COMPLETE_VERIFICATION';

            }

            return 'NONE';


        case 'VALIDATION':

            return 'CORRECT_INPUT';


        case 'CONFLICT':

        case 'NOT_FOUND':

            return 'RELOAD_RESOURCE';


        case 'RATE_LIMIT':

            return 'WAIT_AND_RETRY';


        case 'SERVER':

            if (
                code === API_ERROR_CODES.NOT_IMPLEMENTED
            ) {

                return 'NONE';

            }

            return isMutation(method)

                ? 'CONTACT_SUPPORT'

                : 'RETRY_READ';


        case 'CONTRACT':

        case 'CLIENT':

            return 'CONTACT_SUPPORT';


        default:

            return 'NONE';

    }

}


function resolveMessage(
    code: string,
    category: AppErrorCategory,
    outcomeUnknown: boolean,
): string {

    const knownMessage =

        Object.prototype.hasOwnProperty.call(
            ERROR_MESSAGES,
            code,
        )

            ? ERROR_MESSAGES[code]

            : undefined;

    const message =

        knownMessage ??

        DEFAULT_ERROR_MESSAGES[category];

    if (outcomeUnknown) {

        return message +

            ' The operation may already have been processed.' +

            ' Check its current status before submitting again.';

    }

    return message;

}


/**
 * Supports Retry-After values expressed
 * in seconds or as an HTTP date.
 */
function readRetryAfter(
    value: string | null,
): number | undefined {

    if (!value?.trim()) {

        return undefined;

    }

    if (/^\d+$/.test(value.trim())) {

        const seconds = Number(value);

        return Number.isSafeInteger(seconds)

            ? seconds

            : undefined;

    }

    const date = Date.parse(value);

    if (!Number.isFinite(date)) {

        return undefined;

    }

    return Math.max(

        0,

        Math.ceil(
            (date - Date.now()) / 1000,
        ),

    );

}


/**
 * Converts an unknown failure into one
 * consistent application-level error.
 */
export function normalizeAppError(
    error: unknown,
    context: ErrorNormalizationContext = {},
): AppError {

    // Prevent repeated normalization.

    if (isAppError(error)) {

        return error;

    }

    const method =
        context.method?.toUpperCase();


    // ======================================
    // HTTP ERRORS
    // ======================================

    if (error instanceof HttpErrorResponse) {

        const status = error.status;

        const extracted =
            extractApiError(error.error);

        const fallback =
            fallbackErrorCode(status);

        const isTransportFailure =

            status === 0 ||

            status === 408 ||

            status === 504;

        const isParsingFailure =

            status >= 200 && status < 300;

        const code = isParsingFailure

            ? CLIENT_ERROR_CODES.RESPONSE_CONTRACT_ERROR

            : isTransportFailure

                ? fallback

                : extracted?.code ?? fallback;

        const category = isParsingFailure

            ? 'CONTRACT'

            : classifyError(code, status);

        const outcomeUnknown =

            isMutation(method) &&

            (

                status === 0 ||

                status === 408 ||

                status === 504 ||

                isParsingFailure ||

                (
                    status >= 500 &&
                    status !== 501
                )

            );

        const requestId =

            extracted?.requestId ??

            readRequestId(

                error.headers.get(
                    'X-Request-ID',
                ),

            );

        const retryAfterSeconds =
            readRetryAfter(

                error.headers.get(
                    'Retry-After',
                ),

            );

        return new AppError({

            code,

            category,

            status,

            message:
                resolveMessage(
                    code,
                    category,
                    outcomeUnknown,
                ),

            recovery:
                resolveRecovery(
                    code,
                    category,
                    method,
                    outcomeUnknown,
                ),

            fieldErrors:
                extracted?.fieldErrors ?? [],

            operationOutcomeUnknown:
                outcomeUnknown,

            ...(requestId
                ? { requestId }
                : {}),

            ...(extracted?.timestamp
                ? {
                    timestamp:
                        extracted.timestamp,
                }
                : {}),

            ...(method
                ? { method }
                : {}),

            ...(retryAfterSeconds !== undefined
                ? { retryAfterSeconds }
                : {}),

        });

    }


    // ======================================
    // RXJS REQUEST TIMEOUT
    // ======================================

    if (error instanceof TimeoutError) {

        const outcomeUnknown =
            isMutation(method);

        return new AppError({

            code:
                API_ERROR_CODES.REQUEST_TIMEOUT,

            category: 'TIMEOUT',

            status: null,

            message:
                resolveMessage(

                    API_ERROR_CODES.REQUEST_TIMEOUT,

                    'TIMEOUT',

                    outcomeUnknown,

                ),

            recovery:

                outcomeUnknown

                    ? 'RECONCILE_OPERATION'

                    : 'RETRY_READ',

            operationOutcomeUnknown:
                outcomeUnknown,

            ...(method
                ? { method }
                : {}),

        });

    }


    // ======================================
    // RESPONSE CONTRACT ERROR
    // ======================================

    if (error instanceof ApiResponseContractError) {

        const outcomeUnknown =
            isMutation(method);

        return new AppError({

            code:
                CLIENT_ERROR_CODES.RESPONSE_CONTRACT_ERROR,

            category: 'CONTRACT',

            status: null,

            message:
                resolveMessage(

                    CLIENT_ERROR_CODES.RESPONSE_CONTRACT_ERROR,

                    'CONTRACT',

                    outcomeUnknown,

                ),

            recovery:

                outcomeUnknown

                    ? 'RECONCILE_OPERATION'

                    : 'CONTACT_SUPPORT',

            operationOutcomeUnknown:
                outcomeUnknown,

            ...(method
                ? { method }
                : {}),

        });

    }


    // ======================================
    // UNKNOWN CLIENT ERROR
    // ======================================

    return new AppError({

        code:
            CLIENT_ERROR_CODES.CLIENT_REQUEST_ERROR,

        category: 'CLIENT',

        status: null,

        message:
            DEFAULT_ERROR_MESSAGES.CLIENT,

        recovery:
            'CONTACT_SUPPORT',

        operationOutcomeUnknown: false,

        ...(method
            ? { method }
            : {}),

    });

}