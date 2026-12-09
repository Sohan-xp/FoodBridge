/**
 * FoodBridge Field Error Utilities
 *
 * Task: FE-005.13
 */

import type {
    AbstractControl,
} from '@angular/forms';

import {
    FormGroup,
    FormArray,
} from '@angular/forms';

import type {
    FieldValidationError,
} from '../../models/api';

import type {
    AppError,
} from '../../models/error';


/**
 * Dedicated validation key.
 *
 * Existing Angular validators such as
 * required, email and minlength are preserved.
 */
export const SERVER_VALIDATION_KEY =
    'serverValidation';


export interface AppliedFieldErrorResult {

    readonly appliedFields:
    readonly string[];

    readonly unmatchedErrors:
    readonly FieldValidationError[];

}


/**
 * Groups multiple errors belonging
 * to the same form field.
 */
export function groupFieldErrors(
    errors: readonly FieldValidationError[],
): ReadonlyMap<string, readonly string[]> {

    const result =
        new Map<string, string[]>();

    for (const error of errors) {

        const messages =
            result.get(error.field) ?? [];

        if (!messages.includes(error.message)) {

            messages.push(error.message);

        }

        result.set(
            error.field,
            messages,
        );

    }

    return result;

}


/**
 * Retrieves field-specific messages.
 */
export function getFieldErrorMessages(
    error: AppError,
    field: string,
): readonly string[] {

    return [

        ...new Set(

            error.fieldErrors

                .filter(item =>
                    item.field === field,
                )

                .map(item =>
                    item.message,
                ),

        ),

    ];

}


/**
 * Returns the first validation message
 * for the requested field.
 */
export function getFirstFieldError(
    error: AppError,
    field: string,
): string | undefined {

    return getFieldErrorMessages(
        error,
        field,
    )[0];

}


/**
 * Supports backend field paths such as:
 *
 * email
 * organizationAddress.postalCode
 * documents[0].documentType
 */
function normalizeFieldPath(
    field: string,
): string {

    return field

        .replace(/\[(\d+)\]/g, '.$1')

        .replace(/^\./, '');

}


/**
 * Applies backend field errors without
 * removing unrelated Angular validation errors.
 */
export function applyServerFieldErrors(
    form: AbstractControl,
    error: AppError,
): AppliedFieldErrorResult {

    // Remove obsolete server errors from
    // a previous submission.

    clearAllServerFieldErrors(form);

    const grouped =
        groupFieldErrors(error.fieldErrors);

    const appliedFields: string[] = [];

    const unmatchedErrors:
        FieldValidationError[] = [];


    for (const [field, messages] of grouped) {

        const path =
            normalizeFieldPath(field);

        const control = form.get(path);


        if (!control || control.disabled) {

            unmatchedErrors.push(

                ...error.fieldErrors.filter(
                    item => item.field === field,
                ),

            );

            continue;

        }


        control.setErrors({

            ...(control.errors ?? {}),

            [SERVER_VALIDATION_KEY]:
                [...messages],

        });


        control.markAsTouched();

        appliedFields.push(field);

    }


    return {

        appliedFields,

        unmatchedErrors,

    };

}


/**
 * Reads server validation messages
 * from an individual Angular form control.
 */
export function getControlServerErrors(
    control: AbstractControl | null,
): readonly string[] {

    const value =

        control?.errors?.[SERVER_VALIDATION_KEY];

    if (!Array.isArray(value)) {

        return [];

    }

    return value.filter(

        (item): item is string =>

            typeof item === 'string',

    );

}


/**
 * Removes server validation errors while
 * preserving all other validation errors.
 */
export function clearServerFieldError(
    control: AbstractControl,
): void {

    if (

        !control.errors ||

        !Object.prototype.hasOwnProperty.call(

            control.errors,

            SERVER_VALIDATION_KEY,

        )

    ) {

        return;

    }

    const remaining = {

        ...control.errors,

    };

    delete remaining[SERVER_VALIDATION_KEY];

    control.setErrors(

        Object.keys(remaining).length > 0

            ? remaining

            : null,

    );

}


/**
 * Recursively clears server validation errors
 * from form groups, arrays and controls.
 */
export function clearAllServerFieldErrors(
    control: AbstractControl,
): void {

    if (control instanceof FormGroup) {

        for (const child of Object.values(
            control.controls,
        )) {

            clearAllServerFieldErrors(child);

        }

    } else if (control instanceof FormArray) {

        for (const child of control.controls) {

            clearAllServerFieldErrors(child);

        }

    }

    clearServerFieldError(control);

}