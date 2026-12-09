/**
 * FoodBridge Mock Database Types
 *
 * Task: FE-005.09
 */

import type {
    EntityId,
    SortDirection,
} from '../../core/models';

import type {
    MockDatabase,
} from '../data/mock-database.model';


/**
 * Collections containing identifiable records.
 *
 * Metadata and authentication credentials
 * are excluded from generic resource operations.
 */
export type MockCollectionName = {

    [K in keyof MockDatabase]:

    MockDatabase[K] extends
    readonly { readonly id: EntityId }[]

    ? K

    : never;

}[keyof MockDatabase];


/**
 * Derives an entity type from its collection.
 */
export type MockCollectionEntity<
    K extends MockCollectionName,
> =

    MockDatabase[K] extends readonly (infer T)[]

    ? T

    : never;


/**
 * Shared identifiable resource contract.
 */
export interface MockIdentifiable {

    readonly id: EntityId;

}


/**
 * Shared versioned resource contract.
 */
export interface MockVersionedResource
    extends MockIdentifiable {

    readonly version: number;

}


/**
 * Generic filtering function.
 */
export type MockFilter<T> =
    (record: T) => boolean;


/**
 * Supported sorting values.
 */
export type MockSortValue =

    | string

    | number

    | boolean

    | null

    | undefined;


/**
 * Generic query configuration.
 */
export interface MockQueryOptions<T> {

    readonly page?: number;

    readonly size?: number;

    readonly search?: string;

    readonly searchFields?:
    readonly ((record: T) => unknown)[];

    readonly filter?: MockFilter<T>;

    readonly sortBy?:
    (record: T) => MockSortValue;

    readonly sortDirection?: SortDirection;

}


/**
 * Synchronous database transaction.
 *
 * Transaction callbacks must not perform
 * asynchronous operations or external side effects.
 */
export type MockTransaction<T> =
    (database: MockDatabase) => T;


/**
 * Database summary for development diagnostics.
 */
export interface MockDatabaseSummary {

    readonly schemaVersion: number;

    readonly seedVersion: string;

    readonly createdAt: string;

    readonly users: number;

    readonly donors: number;

    readonly ngos: number;

    readonly collectors: number;

    readonly donations: number;

    readonly requests: number;

    readonly allocations: number;

    readonly pickups: number;

    readonly receipts: number;

    readonly receiptInventories: number;

    readonly distributions: number;

    readonly timelineEvents: number;

}