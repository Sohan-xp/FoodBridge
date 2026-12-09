/**
 * FoodBridge Error Messages
 *
 * Task: FE-005.13
 */

import {
    API_ERROR_CODES,
} from '../models/api';


export const CLIENT_ERROR_CODES = {

    RESPONSE_CONTRACT_ERROR:
        'RESPONSE_CONTRACT_ERROR',

    CLIENT_REQUEST_ERROR:
        'CLIENT_REQUEST_ERROR',

} as const;


export const ERROR_MESSAGES:
    Readonly<Record<string, string>> = Object.freeze({

        // ======================================
        // GENERAL ERRORS
        // ======================================

        [API_ERROR_CODES.UNKNOWN_ERROR]:
            'Something went wrong. Please try again later.',

        [API_ERROR_CODES.INTERNAL_SERVER_ERROR]:
            'The service encountered an unexpected problem.',

        [API_ERROR_CODES.SERVICE_UNAVAILABLE]:
            'The service is temporarily unavailable. Please try again later.',

        [API_ERROR_CODES.NOT_IMPLEMENTED]:
            'This feature is not available yet.',

        [API_ERROR_CODES.BAD_REQUEST]:
            'The submitted request could not be processed.',

        [API_ERROR_CODES.INVALID_REQUEST]:
            'Please review the submitted information.',

        [API_ERROR_CODES.VALIDATION_ERROR]:
            'Please correct the highlighted information and try again.',

        [API_ERROR_CODES.RESOURCE_NOT_FOUND]:
            'The requested record could not be found.',

        [API_ERROR_CODES.METHOD_NOT_ALLOWED]:
            'This operation is not supported.',

        [API_ERROR_CODES.CONFLICT]:
            'The operation conflicts with the current record state.',

        [API_ERROR_CODES.RATE_LIMIT_EXCEEDED]:
            'Too many requests. Please wait before trying again.',


        // ======================================
        // AUTHENTICATION
        // ======================================

        [API_ERROR_CODES.UNAUTHENTICATED]:
            'Please sign in to continue.',

        [API_ERROR_CODES.INVALID_CREDENTIALS]:
            'The email address or password is incorrect.',

        [API_ERROR_CODES.TOKEN_EXPIRED]:
            'Your session requires renewal.',

        [API_ERROR_CODES.INVALID_TOKEN]:
            'Your authentication session is no longer valid.',

        [API_ERROR_CODES.ACCOUNT_DISABLED]:
            'Your account is currently unavailable. Contact support if you need assistance.',

        [API_ERROR_CODES.EMAIL_NOT_VERIFIED]:
            'Please verify your email address before continuing.',


        // ======================================
        // AUTHORIZATION
        // ======================================

        [API_ERROR_CODES.ACCESS_DENIED]:
            'You do not have permission to perform this operation.',

        [API_ERROR_CODES.ROLE_NOT_ALLOWED]:
            'This operation is not available for your account role.',

        [API_ERROR_CODES.RESOURCE_ACCESS_DENIED]:
            'You are not authorized to access this record.',

        [API_ERROR_CODES.NGO_NOT_VERIFIED]:
            'Complete your NGO verification before accessing this feature.',


        // ======================================
        // DONATIONS
        // ======================================

        [API_ERROR_CODES.DONATION_NOT_FOUND]:
            'This donation could not be found.',

        [API_ERROR_CODES.DONATION_EXPIRED]:
            'This donation has reached its declared availability deadline.',

        [API_ERROR_CODES.DONATION_UNAVAILABLE]:
            'This donation is no longer available for the requested operation.',

        [API_ERROR_CODES.INSUFFICIENT_QUANTITY]:
            'The available food quantity has changed. Review the latest quantity before continuing.',


        // ======================================
        // REQUESTS AND ALLOCATIONS
        // ======================================

        [API_ERROR_CODES.DUPLICATE_REQUEST]:
            'Your organization already has a pending request for this donation.',

        [API_ERROR_CODES.REQUEST_NOT_FOUND]:
            'This food request could not be found.',

        [API_ERROR_CODES.REQUEST_ALREADY_PROCESSED]:
            'This food request has already been processed.',

        [API_ERROR_CODES.REQUEST_EXPIRED]:
            'This food request has expired.',

        [API_ERROR_CODES.INVALID_APPROVAL_QUANTITY]:
            'The approval quantity exceeds the requested or available amount.',

        [API_ERROR_CODES.ALLOCATION_NOT_FOUND]:
            'This food allocation could not be found.',

        [API_ERROR_CODES.ALLOCATION_LIMIT_EXCEEDED]:
            'The requested allocation exceeds the available reservation.',

        [API_ERROR_CODES.ALLOCATION_EXPIRED]:
            'The food reservation has expired.',

        [API_ERROR_CODES.INVALID_ALLOCATION_STATUS]:
            'This allocation cannot be modified in its current state.',

        [API_ERROR_CODES.INVALID_RELEASE_QUANTITY]:
            'The selected quantity cannot be released from this reservation.',

        [API_ERROR_CODES.ALLOCATION_ALREADY_COLLECTED]:
            'Collected food cannot be released back into the original reservation.',

        [API_ERROR_CODES.VERSION_CONFLICT]:
            'This record has changed. Reload the latest information before submitting your changes.',


        // ======================================
        // PICKUP AND COLLECTOR OPERATIONS
        // ======================================

        [API_ERROR_CODES.PICKUP_NOT_FOUND]:
            'This pickup could not be found.',

        [API_ERROR_CODES.COLLECTOR_NOT_ASSIGNED]:
            'A collector must be assigned before continuing.',

        [API_ERROR_CODES.INVALID_PICKUP_STATUS]:
            'This action is unavailable in the current pickup state.',

        [API_ERROR_CODES.PICKUP_WINDOW_EXPIRED]:
            'The scheduled pickup window has expired.',

        [API_ERROR_CODES.PICKUP_CAPACITY_EXCEEDED]:
            'The pickup quantity exceeds the remaining reservation capacity.',

        [API_ERROR_CODES.INVALID_PICKUP_QUANTITY]:
            'Review the selected pickup quantity.',

        [API_ERROR_CODES.PICKUP_ALREADY_COLLECTED]:
            'The food for this pickup has already been collected.',

        [API_ERROR_CODES.PICKUP_SCHEDULE_CONFLICT]:
            'The selected pickup schedule conflicts with an existing operation.',

        [API_ERROR_CODES.ASSIGNMENT_NOT_FOUND]:
            'This collector assignment could not be found.',

        [API_ERROR_CODES.ASSIGNMENT_EXPIRED]:
            'This collector assignment has expired.',

        [API_ERROR_CODES.INVALID_ASSIGNMENT_STATUS]:
            'This assignment cannot be changed in its current state.',

        [API_ERROR_CODES.COLLECTOR_UNAVAILABLE]:
            'The selected collector is currently unavailable.',

        [API_ERROR_CODES.COLLECTOR_ORGANIZATION_MISMATCH]:
            'The collector does not belong to the authorized organization.',


        // ======================================
        // FOOD SAFETY AND INSPECTION
        // ======================================

        [API_ERROR_CODES.INSPECTION_FAILED]:
            'The food inspection did not meet the required conditions.',

        [API_ERROR_CODES.INSPECTION_REQUIRED]:
            'Complete the food inspection before continuing.',

        [API_ERROR_CODES.INSPECTION_INCOMPLETE]:
            'Complete all required inspection checks.',

        [API_ERROR_CODES.INSPECTION_OUTDATED]:
            'A new inspection is required before continuing.',

        [API_ERROR_CODES.INVALID_INSPECTION_QUANTITY]:
            'Review the inspection quantity information.',

        [API_ERROR_CODES.FOOD_SAFETY_REJECTED]:
            'The food has been rejected for safety reasons.',


        // ======================================
        // OTP AND HANDOVER
        // ======================================

        [API_ERROR_CODES.INVALID_OTP]:
            'The verification code is incorrect.',

        [API_ERROR_CODES.OTP_EXPIRED]:
            'The verification code has expired. Request a new code.',

        [API_ERROR_CODES.OTP_ALREADY_USED]:
            'This verification code has already been used.',

        [API_ERROR_CODES.OTP_NOT_GENERATED]:
            'A handover verification code has not been generated.',

        [API_ERROR_CODES.OTP_ATTEMPTS_EXCEEDED]:
            'The allowed verification attempts have been exceeded.',

        [API_ERROR_CODES.OTP_CHALLENGE_MISMATCH]:
            'The verification code does not match the current handover.',

        [API_ERROR_CODES.HANDOVER_ALREADY_COMPLETED]:
            'This food handover has already been completed.',

        [API_ERROR_CODES.HANDOVER_NOT_ALLOWED]:
            'The handover cannot proceed in its current state.',


        // ======================================
        // TRANSPORT AND RECEIPT
        // ======================================

        [API_ERROR_CODES.INVALID_TRANSPORTATION_STATUS]:
            'The transportation status does not allow this action.',

        [API_ERROR_CODES.DELIVERY_NOT_CONFIRMED]:
            'Confirm delivery before recording the NGO receipt.',

        [API_ERROR_CODES.RECEIPT_ALREADY_CONFIRMED]:
            'This food receipt has already been confirmed.',

        [API_ERROR_CODES.INVALID_RECEIPT_QUANTITY]:
            'Review the received, accepted and rejected food quantities.',

        [API_ERROR_CODES.RECEIPT_NOT_FOUND]:
            'The requested food receipt could not be found.',

        [API_ERROR_CODES.RECEIPT_INVENTORY_EXPIRED]:
            'This food inventory has reached its declared consumption deadline.',

        [API_ERROR_CODES.INSUFFICIENT_RECEIPT_INVENTORY]:
            'The remaining usable food inventory is insufficient.',


        // ======================================
        // DISTRIBUTION
        // ======================================

        [API_ERROR_CODES.DISTRIBUTION_NOT_FOUND]:
            'This distribution record could not be found.',

        [API_ERROR_CODES.INVALID_DISTRIBUTION_STATUS]:
            'This distribution cannot be modified in its current state.',

        [API_ERROR_CODES.INVALID_DISTRIBUTION_QUANTITY]:
            'Review the distribution quantity information.',

        [API_ERROR_CODES.DISTRIBUTION_QUANTITY_EXCEEDED]:
            'The selected quantity exceeds the outstanding distribution stock.',

        [API_ERROR_CODES.DISTRIBUTION_QUANTITY_UNRESOLVED]:
            'Resolve the remaining food quantity before completing distribution.',

        [API_ERROR_CODES.DISTRIBUTION_ALREADY_COMPLETED]:
            'This distribution has already been completed.',

        [API_ERROR_CODES.INVALID_BENEFICIARY_STATISTICS]:
            'Review the recorded beneficiary information.',

        [API_ERROR_CODES.EVIDENCE_PRIVACY_VIOLATION]:
            'The evidence does not meet the required privacy conditions.',


        // ======================================
        // WORKFLOW AND INCIDENTS
        // ======================================

        [API_ERROR_CODES.INVALID_STATUS_TRANSITION]:
            'This operation is not allowed in the current workflow state.',

        [API_ERROR_CODES.INCIDENT_NOT_FOUND]:
            'This incident record could not be found.',

        [API_ERROR_CODES.INCIDENT_ALREADY_RESOLVED]:
            'This incident has already been resolved.',

        [API_ERROR_CODES.IDEMPOTENCY_CONFLICT]:
            'This operation conflicts with an earlier submission. Review its current status.',


        // ======================================
        // NETWORK AND CLIENT ERRORS
        // ======================================

        [API_ERROR_CODES.NETWORK_ERROR]:
            'Unable to connect to the service. Check your connection and try again.',

        [API_ERROR_CODES.REQUEST_TIMEOUT]:
            'The service took too long to respond.',

        [CLIENT_ERROR_CODES.RESPONSE_CONTRACT_ERROR]:
            'The service returned an unexpected response.',

        [CLIENT_ERROR_CODES.CLIENT_REQUEST_ERROR]:
            'The application could not prepare or process this request.',

    });


export const DEFAULT_ERROR_MESSAGES = {

    NETWORK:
        'Unable to connect to the service.',

    TIMEOUT:
        'The service took too long to respond.',

    AUTHENTICATION:
        'Authentication is required to continue.',

    AUTHORIZATION:
        'You do not have permission to perform this operation.',

    VALIDATION:
        'Please review the submitted information.',

    NOT_FOUND:
        'The requested information could not be found.',

    CONFLICT:
        'The record has changed or conflicts with the requested operation.',

    RATE_LIMIT:
        'Too many requests. Please wait before trying again.',

    SERVER:
        'The service is temporarily unable to complete this request.',

    CONTRACT:
        'The service returned an unexpected response.',

    CLIENT:
        'The application could not process this request.',

    UNKNOWN:
        'Something went wrong. Please try again later.',

} as const;