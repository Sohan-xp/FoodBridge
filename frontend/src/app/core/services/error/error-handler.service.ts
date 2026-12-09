/**
 * FoodBridge Error Handler Service
 *
 * Task: FE-005.13
 */

import {
    Injectable,
    inject,
} from '@angular/core';

import {
    AppConfigService,
} from '../../config/app-config.service';

import type {
    AppError,
} from '../../models/error';

import {
    ERROR_MESSAGES,
} from '../../constants/error-messages.constants';

import {
    normalizeAppError,
} from './error-normalizer';

import type {
    ErrorNormalizationContext,
} from './error-normalizer';


@Injectable({
    providedIn: 'root',
})
export class ErrorHandlerService {

    private readonly config =
        inject(AppConfigService);


    /**
     * The same normalized error may pass through
     * the HTTP interceptor and ApiService.
     *
     * WeakSet prevents duplicate logging without
     * permanently retaining old error objects.
     */
    private readonly loggedErrors =
        new WeakSet<AppError>();


    /**
     * Normalizes an error without logging it.
     */
    normalize(
        error: unknown,
        context: ErrorNormalizationContext = {},
    ): AppError {

        return normalizeAppError(

            error,

            context,

        );

    }


    /**
     * Normalizes and safely logs a failure.
     */
    handle(
        error: unknown,
        context: ErrorNormalizationContext = {},
    ): AppError {

        const normalized =
            this.normalize(
                error,
                context,
            );

        this.log(normalized);

        return normalized;

    }


    /**
     * Returns a safe user-facing message.
     */
    getMessage(
        error: unknown,
    ): string {

        return this.normalize(error).message;

    }


    /**
     * Indicates that a resource should
     * be reloaded before the next mutation.
     */
    requiresResourceReload(
        error: unknown,
    ): boolean {

        const normalized =
            this.normalize(error);

        return (

            normalized.recovery ===
            'RELOAD_RESOURCE' ||

            normalized.recovery ===
            'RECONCILE_OPERATION'

        );

    }


    /**
     * Determines whether authentication
     * recovery may be needed.
     */
    requiresAuthenticationRecovery(
        error: unknown,
    ): boolean {

        const normalized =
            this.normalize(error);

        return (

            normalized.recovery ===
            'REAUTHENTICATE' ||

            normalized.recovery ===
            'REFRESH_SESSION'

        );

    }


    /**
     * Returns true only when the current
     * operation is a read and its recovery
     * policy permits another attempt.
     *
     * This method never executes a retry.
     */
    canRetryRead(
        error: unknown,
        method: string = 'GET',
    ): boolean {

        const isRead = [

            'GET',

            'HEAD',

            'OPTIONS',

        ].includes(method.toUpperCase());

        if (!isRead) {

            return false;

        }

        const normalized =
            this.normalize(error, { method });

        return (

            !normalized.operationOutcomeUnknown &&

            (

                normalized.recovery ===
                'RETRY_READ' ||

                normalized.recovery ===
                'CHECK_CONNECTION' ||

                normalized.recovery ===
                'WAIT_AND_RETRY'

            )

        );

    }


    /**
     * Development-only diagnostic logging.
     *
     * No request bodies, raw HTTP errors,
     * token values or field contents are logged.
     */
    private log(
        error: AppError,
    ): void {

        if (

            this.config.isProduction ||

            !this.config.enableDebugLogs ||

            this.loggedErrors.has(error)

        ) {

            return;

        }

        this.loggedErrors.add(error);

        const knownCode =

            Object.prototype.hasOwnProperty.call(

                ERROR_MESSAGES,

                error.code,

            )

                ? error.code

                : 'UNRECOGNIZED_ERROR_CODE';

        const metadata = {

            code: knownCode,

            category: error.category,

            status: error.status,

            method: error.method,

            recovery: error.recovery,

            operationOutcomeUnknown:
                error.operationOutcomeUnknown,

            fieldErrorCount:
                error.fieldErrors.length,

        };

        if (

            error.category === 'SERVER' ||

            error.category === 'CONTRACT' ||

            error.category === 'CLIENT'

        ) {

            console.error(

                '[FoodBridge API Error]',

                metadata,

            );

        } else {

            console.warn(

                '[FoodBridge API Error]',

                metadata,

            );

        }

    }

}