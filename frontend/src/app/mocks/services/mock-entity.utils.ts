/**
 * FoodBridge Mock Entity Utilities
 *
 * Task: FE-005.09
 */

import type {
    EntityId,
    IsoDateTimeString,
    VersionedBaseEntity,
    ApiErrorCode,
} from '../../core/models';

import {
    API_ERROR_CODES,
} from '../../core/models/api/api-error.model';

import type {
    MockIdentifiable,
    MockVersionedResource,
} from './mock-database.types';

import {
    MockDatabaseError,
} from './mock-database-error';


/**
 * Creates independent JSON-compatible copies.
 *
 * Intended only for the current mock data schema.
 * Does not support File, Map, Set or functions.
 */
export function cloneMockData<T>(
    value: T,
): T {

    if (value === undefined) {

        return value;

    }

    return JSON.parse(
        JSON.stringify(value),
    ) as T;

}


/**
 * Generates a fresh resource ID.
 *
 * UUID-based suffixes prevent accidental reuse
 * when records are removed.
 */
export function createMockResourceId(
    prefix: string,
): EntityId {

    const normalized =
        prefix.trim().toUpperCase();

    if (!/^[A-Z][A-Z0-9-]*$/.test(normalized)) {

        throw new MockDatabaseError(

            API_ERROR_CODES.VALIDATION_ERROR,

            'Invalid resource ID prefix.',

            400,

        );

    }

    return `${normalized}-${crypto.randomUUID()}`;

}


/**
 * Retrieves a required record.
 */
export function requireMockEntity<
    T extends MockIdentifiable,
>(
    records: readonly T[],
    id: EntityId,
    resourceName: string = 'Resource',
    errorCode: ApiErrorCode =
        API_ERROR_CODES.RESOURCE_NOT_FOUND,
): T {

    const record = records.find(
        item => item.id === id,
    );

    if (!record) {

        throw new MockDatabaseError(

            errorCode,

            `${resourceName} ${id} was not found.`,

            404,

        );

    }

    return record;

}


/**
 * Ensures that the caller's expected version
 * matches the current persisted version.
 */
export function assertMockVersion(
    record: MockVersionedResource,
    expectedVersion: number,
): void {

    if (
        !Number.isSafeInteger(expectedVersion) ||
        expectedVersion < 0
    ) {

        throw new MockDatabaseError(

            API_ERROR_CODES.VALIDATION_ERROR,

            'Invalid resource version.',

            400,

        );

    }

    if (record.version !== expectedVersion) {

        throw new MockDatabaseError(

            API_ERROR_CODES.VERSION_CONFLICT,

            `Resource ${record.id} has changed. ` +
            'Refresh the record before retrying.',

            409,

        );

    }

}


/**
 * Creates timestamps and an initial version
 * for a new resource.
 */
export function createMockEntityMetadata(
    id: EntityId,
    timestamp: IsoDateTimeString =
        new Date().toISOString(),
): VersionedBaseEntity {

    return {

        id,

        version: 1,

        createdAt: timestamp,

        updatedAt: timestamp,

    };

}


/**
 * Replaces a versioned resource with a new version.
 *
 * Entity identity and creation timestamp
 * cannot be changed by the patch.
 */
export function updateMockVersionedEntity<
    T extends VersionedBaseEntity,
>(
    record: T,
    patch: Partial<T>,
    timestamp: IsoDateTimeString =
        new Date().toISOString(),
): T {

    return {

        ...record,

        ...patch,

        id: record.id,

        createdAt: record.createdAt,

        updatedAt: timestamp,

        version: record.version + 1,

    };

}


/**
 * Inserts a resource without allowing
 * duplicate identifiers.
 */
export function insertMockEntity<
    T extends MockIdentifiable,
>(
    records: T[],
    record: T,
): T {

    if (records.some(item =>
        item.id === record.id,
    )) {

        throw new MockDatabaseError(

            API_ERROR_CODES.CONFLICT,

            `Resource ${record.id} already exists.`,

            409,

        );

    }

    records.push(record);

    return record;

}


/**
 * Replaces an existing resource in its collection.
 */
export function replaceMockEntity<
    T extends MockIdentifiable,
>(
    records: T[],
    record: T,
): T {

    const index = records.findIndex(
        item => item.id === record.id,
    );

    if (index === -1) {

        throw new MockDatabaseError(

            API_ERROR_CODES.RESOURCE_NOT_FOUND,

            `Resource ${record.id} was not found.`,

            404,

        );

    }

    records[index] = record;

    return record;

}