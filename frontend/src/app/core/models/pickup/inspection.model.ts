/**
 * FoodBridge Food Inspection Models
 *
 * Task: FE-005.07
 *
 * Defines food inspection checklist,
 * inspection outcomes and evidence.
 */

import type {
    VersionedBaseEntity,
    EntityId,
    IsoDateTimeString,
    Quantity,
    Attachment,
    GeoCoordinates,
} from '../common';

import {
    isValidQuantity,
    isPositiveQuantity,
    hasSameMeasurementUnit,
} from '../common/quantity.model';


export const INSPECTION_CHECK_CODES = {

    PACKAGING_INTEGRITY: 'PACKAGING_INTEGRITY',

    VISIBLE_CONTAMINATION: 'VISIBLE_CONTAMINATION',

    SPOILAGE_INDICATORS: 'SPOILAGE_INDICATORS',

    STORAGE_CONDITION: 'STORAGE_CONDITION',

    TEMPERATURE_CONTROL: 'TEMPERATURE_CONTROL',

    EXPIRY_INFORMATION: 'EXPIRY_INFORMATION',

    QUANTITY_VERIFICATION: 'QUANTITY_VERIFICATION',

    ALLERGEN_INFORMATION: 'ALLERGEN_INFORMATION',

    TRANSPORT_SUITABILITY: 'TRANSPORT_SUITABILITY',

} as const;


export type InspectionCheckCode =
    typeof INSPECTION_CHECK_CODES[
    keyof typeof INSPECTION_CHECK_CODES
    ];


export const INSPECTION_CHECK_RESULTS = {

    PASS: 'PASS',

    FAIL: 'FAIL',

    NOT_APPLICABLE: 'NOT_APPLICABLE',

    UNABLE_TO_VERIFY: 'UNABLE_TO_VERIFY',

} as const;


export type InspectionCheckResult =
    typeof INSPECTION_CHECK_RESULTS[
    keyof typeof INSPECTION_CHECK_RESULTS
    ];


export interface InspectionChecklistDefinition {

    readonly code: InspectionCheckCode;

    readonly label: string;

    readonly description?: string;

    readonly required: boolean;

    readonly critical: boolean;

    readonly allowNotApplicable: boolean;

}


export interface InspectionChecklistTemplate {

    readonly id: EntityId;

    readonly version: number;

    readonly items:
    readonly InspectionChecklistDefinition[];

}


/**
 * Example default checklist for mock development.
 *
 * Real requirements depend on food category,
 * storage conditions and approved safety policy.
 */
export const DEFAULT_INSPECTION_CHECKLIST:
    readonly InspectionChecklistDefinition[] = [

        {
            code: 'PACKAGING_INTEGRITY',
            label: 'Packaging Integrity',
            required: true,
            critical: true,
            allowNotApplicable: false,
        },

        {
            code: 'VISIBLE_CONTAMINATION',
            label: 'No Visible Contamination',
            required: true,
            critical: true,
            allowNotApplicable: false,
        },

        {
            code: 'SPOILAGE_INDICATORS',
            label: 'No Observable Spoilage Indicators',
            required: true,
            critical: true,
            allowNotApplicable: false,
        },

        {
            code: 'STORAGE_CONDITION',
            label: 'Storage Conditions Verified',
            required: true,
            critical: true,
            allowNotApplicable: false,
        },

        {
            code: 'TEMPERATURE_CONTROL',
            label: 'Temperature Control Verified',
            required: true,
            critical: true,
            allowNotApplicable: true,
        },

        {
            code: 'EXPIRY_INFORMATION',
            label: 'Expiry Information Verified',
            required: true,
            critical: true,
            allowNotApplicable: false,
        },

        {
            code: 'QUANTITY_VERIFICATION',
            label: 'Food Quantity Verified',
            required: true,
            critical: false,
            allowNotApplicable: false,
        },

        {
            code: 'ALLERGEN_INFORMATION',
            label: 'Allergen Information Reviewed',
            required: true,
            critical: false,
            allowNotApplicable: false,
        },

        {
            code: 'TRANSPORT_SUITABILITY',
            label: 'Suitable Transport Available',
            required: true,
            critical: true,
            allowNotApplicable: false,
        },

    ];


export interface InspectionChecklistResponse {

    readonly code: InspectionCheckCode;

    readonly result: InspectionCheckResult;

    readonly remarks?: string;

}


export const INSPECTION_STATUSES = {

    PENDING: 'PENDING',

    PASSED: 'PASSED',

    PARTIALLY_PASSED: 'PARTIALLY_PASSED',

    FAILED: 'FAILED',

    SUPERSEDED: 'SUPERSEDED',

} as const;


export type InspectionStatus =
    typeof INSPECTION_STATUSES[
    keyof typeof INSPECTION_STATUSES
    ];


export type InspectionOutcome =
    | 'PASSED'
    | 'PARTIALLY_PASSED'
    | 'FAILED';


export interface InspectionQuantities {

    readonly planned: Quantity;

    readonly presented: Quantity;

    readonly accepted: Quantity;

    readonly rejected: Quantity;

    readonly missing: Quantity;

}


export interface TemperatureReading {

    readonly temperatureCelsius: number;

    readonly measuredAt: IsoDateTimeString;

    readonly measurementMethod?: string;

}


export interface FoodInspection
    extends VersionedBaseEntity {

    readonly pickupId: EntityId;

    readonly collectorId: EntityId;

    readonly assignmentId: EntityId;

    readonly status: InspectionStatus;

    readonly checklistTemplateId: EntityId;

    readonly checklistTemplateVersion: number;

    readonly checklist:
    readonly InspectionChecklistResponse[];

    readonly quantities: InspectionQuantities;

    readonly temperatureReadings:
    readonly TemperatureReading[];

    readonly inspectedAt: IsoDateTimeString;

    readonly coordinates?: GeoCoordinates;

    readonly remarks?: string;

    readonly rejectionReason?: string;

    readonly evidence: readonly Attachment[];

}


/**
 * Submit collector inspection observations.
 *
 * Backend determines the authoritative outcome.
 */
export interface SubmitFoodInspectionRequest {

    readonly pickupVersion: number;

    readonly checklistTemplateId: EntityId;

    readonly checklistTemplateVersion: number;

    readonly checklist:
    readonly InspectionChecklistResponse[];

    readonly presentedQuantity: Quantity;

    readonly acceptedQuantity: Quantity;

    readonly rejectedQuantity: Quantity;

    readonly temperatureReadings?:
    readonly TemperatureReading[];

    readonly coordinates?: GeoCoordinates;

    readonly remarks?: string;

    readonly rejectionReason?: string;

    readonly evidenceIds?: readonly EntityId[];

}


export function hasValidInspectionQuantities(
    quantities: InspectionQuantities,
): boolean {

    const values = [

        quantities.planned,
        quantities.presented,
        quantities.accepted,
        quantities.rejected,
        quantities.missing,

    ];

    if (!isPositiveQuantity(quantities.planned)) {

        return false;

    }

    if (!values.every(quantity =>
        isValidQuantity(quantity) &&
        hasSameMeasurementUnit(
            quantities.planned,
            quantity,
        )
    )) {

        return false;

    }

    const presentedTotal =
        quantities.accepted.value +
        quantities.rejected.value;

    const plannedTotal =
        quantities.presented.value +
        quantities.missing.value;

    if (
        !Number.isFinite(presentedTotal) ||
        !Number.isFinite(plannedTotal)
    ) {

        return false;

    }

    const tolerance = Number.EPSILON *
        Math.max(
            1,
            quantities.planned.value,
            plannedTotal,
        ) * 8;

    return (

        Math.abs(
            quantities.presented.value -
            presentedTotal,
        ) <= tolerance &&

        Math.abs(
            quantities.planned.value -
            plannedTotal,
        ) <= tolerance

    );

}


/**
 * Checks whether all required checklist
 * responses have been supplied.
 *
 * This does not certify food safety.
 */
export function isInspectionChecklistComplete(
    definitions:
        readonly InspectionChecklistDefinition[],
    responses:
        readonly InspectionChecklistResponse[],
): boolean {

    const uniqueCodes = new Set(
        responses.map(response => response.code),
    );

    if (uniqueCodes.size !== responses.length) {

        return false;

    }

    if (responses.some(response =>
        !definitions.some(
            definition =>
                definition.code === response.code,
        )
    )) {

        return false;

    }

    return definitions.every(definition => {

        const response = responses.find(
            item => item.code === definition.code,
        );

        if (!response) {

            return !definition.required;

        }

        if (
            !Object.values(
                INSPECTION_CHECK_RESULTS,
            ).includes(response.result)
        ) {

            return false;

        }

        if (
            response.result === 'NOT_APPLICABLE' &&
            !definition.allowNotApplicable
        ) {

            return false;

        }

        return true;

    });

}


/**
 * Conservative frontend check for critical failures.
 *
 * Server-side policy remains authoritative.
 */
export function hasCriticalInspectionFailure(
    definitions:
        readonly InspectionChecklistDefinition[],
    responses:
        readonly InspectionChecklistResponse[],
): boolean {

    return definitions.some(definition => {

        if (!definition.critical) {

            return false;

        }

        const response = responses.find(
            item => item.code === definition.code,
        );

        if (!response) {

            return true;

        }

        return (

            response.result === 'FAIL' ||

            response.result === 'UNABLE_TO_VERIFY' ||

            (
                response.result === 'NOT_APPLICABLE' &&
                !definition.allowNotApplicable
            )

        );

    });

}