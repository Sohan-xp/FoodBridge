/**
 * FoodBridge Attachment Models
 *
 * Task: FE-005.03
 *
 * Defines uploaded file metadata,
 * attachment categories and upload state.
 */

import type {

    EntityId,

    IsoDateTimeString,

} from './base-entity.model';


/**
 * Supported attachment categories.
 */
export const ATTACHMENT_CATEGORIES = {

    PROFILE_IMAGE: 'PROFILE_IMAGE',

    NGO_VERIFICATION_DOCUMENT:
        'NGO_VERIFICATION_DOCUMENT',

    DONATION_IMAGE:
        'DONATION_IMAGE',

    INSPECTION_EVIDENCE:
        'INSPECTION_EVIDENCE',

    HANDOVER_EVIDENCE:
        'HANDOVER_EVIDENCE',

    DISTRIBUTION_EVIDENCE:
        'DISTRIBUTION_EVIDENCE',

    INCIDENT_EVIDENCE:
        'INCIDENT_EVIDENCE',

    OTHER:
        'OTHER',

} as const;


export type AttachmentCategory =
    typeof ATTACHMENT_CATEGORIES[
    keyof typeof ATTACHMENT_CATEGORIES
    ];


/**
 * Supported attachment processing states.
 */
export const ATTACHMENT_STATUSES = {

    PENDING: 'PENDING',

    PROCESSING: 'PROCESSING',

    AVAILABLE: 'AVAILABLE',

    REJECTED: 'REJECTED',

    FAILED: 'FAILED',

} as const;


export type AttachmentStatus =
    typeof ATTACHMENT_STATUSES[
    keyof typeof ATTACHMENT_STATUSES
    ];


/**
 * Metadata returned after file upload.
 */
export interface Attachment {

    readonly id: EntityId;

    readonly fileName: string;

    readonly mimeType: string;

    readonly sizeBytes: number;

    readonly category: AttachmentCategory;

    readonly status: AttachmentStatus;

    readonly uploadedAt: IsoDateTimeString;

    readonly uploadedBy?: EntityId;

    readonly description?: string;

}


/**
 * Metadata for an authorized temporary
 * file-access URL.
 */
export interface AttachmentAccess {

    readonly attachmentId: EntityId;

    readonly url: string;

    readonly expiresAt?: IsoDateTimeString;

}


/**
 * File upload input.
 *
 * File objects belong to the browser
 * upload workflow, not JSON API models.
 */
export interface FileUploadRequest {

    readonly file: File;

    readonly category: AttachmentCategory;

    readonly resourceId?: EntityId;

    readonly description?: string;

}


/**
 * Client-side file upload progress.
 */
export interface FileUploadProgress {

    readonly loadedBytes: number;

    readonly totalBytes?: number;

    readonly percentage?: number;

    readonly completed: boolean;

}


/**
 * Preliminary frontend upload limits.
 */
export const FILE_UPLOAD_LIMITS = {

    IMAGE_MAX_BYTES: 5 * 1024 * 1024,

    DOCUMENT_MAX_BYTES: 10 * 1024 * 1024,

} as const;


/**
 * Supported image MIME types.
 */
export const ALLOWED_IMAGE_TYPES = [

    'image/jpeg',

    'image/png',

    'image/webp',

] as const;


/**
 * Supported document MIME types.
 */
export const ALLOWED_DOCUMENT_TYPES = [

    'application/pdf',

    'image/jpeg',

    'image/png',

] as const;