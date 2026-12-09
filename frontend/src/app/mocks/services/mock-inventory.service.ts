/**
 * FoodBridge Mock Receipt Inventory Service
 *
 * Task: FE-005.09
 */

import {
    Injectable,
    inject,
} from '@angular/core';

import type {
    EntityId,
    Quantity,
    FoodReceiptInventory,
    ReceiptInventoryFilterParams,
    MarkReceiptInventoryUnavailableRequest,
    ReceiptInventoryChangeResult,
    PaginatedData,
    AuthenticatedUser,
    DistributionQuantities,
} from '../../core/models';

import {
    API_ERROR_CODES,
    PERMISSIONS,
    isPositiveQuantity,
    hasSameMeasurementUnit,
    hasValidReceiptInventory,
    hasValidDistributionQuantities,
    canReserveDistributionQuantity,
} from '../../core/models';

import type {
    MockDatabase,
} from '../data/mock-database.model';

import {
    MockDatabaseService,
} from './mock-database.service';

import {
    MockDatabaseError,
} from './mock-database-error';

import {
    requireMockEntity,
    assertMockVersion,
    updateMockVersionedEntity,
    replaceMockEntity,
} from './mock-entity.utils';


/**
 * Supported stock transfer operations.
 *
 * These helpers do not commit database changes.
 */
export type MockInventoryTransfer =

    | 'RESERVE'

    | 'DISTRIBUTE'

    | 'RELEASE'

    | 'AVAILABLE_TO_UNAVAILABLE'

    | 'RESERVED_TO_UNAVAILABLE';


@Injectable({
    providedIn: 'root',
})
export class MockInventoryService {

    private readonly database =
        inject(MockDatabaseService);


    /**
     * Lists inventory belonging to an authorized NGO.
     */
    list(
        actorUserId: EntityId,
        filters: ReceiptInventoryFilterParams = {},
    ): PaginatedData<FoodReceiptInventory> {

        const user =
            this.database.requireById(

                'users',

                actorUserId,

            );

        this.assertInventoryPermission(
            user,
            false,
        );

        const receipts =
            this.database.findAll('receipts');

        const now = Date.now();


        return this.database.query(

            'receiptInventories',

            {

                ...(filters.page !== undefined
                    ? { page: filters.page }
                    : {}),

                ...(filters.size !== undefined
                    ? { size: filters.size }
                    : {}),

                ...(filters.search !== undefined
                    ? { search: filters.search }
                    : {}),

                searchFields: [

                    inventory => inventory.id,

                    inventory => inventory.receiptId,

                ],

                filter: inventory => {

                    if (
                        inventory.ngoId !== user.ngoId
                    ) {

                        return false;

                    }

                    const receipt = receipts.find(

                        item =>
                            item.id === inventory.receiptId,

                    );

                    if (!receipt) {

                        return false;

                    }

                    if (

                        filters.pickupId &&

                        receipt.pickupId !== filters.pickupId

                    ) {

                        return false;

                    }

                    if (

                        filters.donationId &&

                        receipt.donationId !== filters.donationId

                    ) {

                        return false;

                    }

                    if (

                        filters.availableOnly &&

                        inventory.quantities.available.value <= 0

                    ) {

                        return false;

                    }

                    const expiry = Date.parse(
                        inventory.consumeBy,
                    );

                    if (

                        !filters.includeExpired &&

                        (
                            !Number.isFinite(expiry) ||

                            expiry <= now
                        )

                    ) {

                        return false;

                    }

                    return true;

                },

                sortBy:
                    inventory => inventory.consumeBy,

                sortDirection:
                    filters.sortDirection ?? 'asc',

            },

        );

    }


    /**
     * Retrieves a specific authorized inventory.
     */
    getById(
        actorUserId: EntityId,
        inventoryId: EntityId,
    ): FoodReceiptInventory {

        const user =
            this.database.requireById(

                'users',

                actorUserId,

            );

        this.assertInventoryPermission(
            user,
            false,
        );

        const inventory =
            this.database.requireById(

                'receiptInventories',

                inventoryId,

            );

        this.assertInventoryOwnership(

            user,

            inventory,

        );

        return inventory;

    }


    /**
     * Checks basic capacity for a new distribution.
     *
     * This is a read-only eligibility check.
     */
    canReserve(
        actorUserId: EntityId,
        inventoryId: EntityId,
        quantity: Quantity,
    ): boolean {

        const inventory = this.getById(

            actorUserId,

            inventoryId,

        );

        return canReserveDistributionQuantity(

            inventory,

            quantity,

            Date.now(),

        );

    }


    /**
     * Removes currently available stock.
     *
     * Reserved distribution stock must be
     * resolved through its distribution record.
     */
    markUnavailable(
        actorUserId: EntityId,
        inventoryId: EntityId,
        payload: MarkReceiptInventoryUnavailableRequest,
    ): ReceiptInventoryChangeResult {

        return this.database.transaction(db => {

            const user = requireMockEntity(

                db.users,

                actorUserId,

                'User',

            );

            this.assertInventoryPermission(

                user,

                true,

            );

            this.assertEligibleNgo(
                db,
                user,
            );


            const inventory = requireMockEntity(

                db.receiptInventories,

                inventoryId,

                'Receipt inventory',

                API_ERROR_CODES.RECEIPT_NOT_FOUND,

            );

            this.assertInventoryOwnership(

                user,

                inventory,

            );

            assertMockVersion(

                inventory,

                payload.version,

            );

            if (!payload.reason.trim()) {

                throw new MockDatabaseError(

                    API_ERROR_CODES.VALIDATION_ERROR,

                    'A reason is required for unavailable stock.',

                    400,

                );

            }

            const timestamp =
                new Date().toISOString();


            const updatedInventory =
                transferMockInventoryQuantity(

                    inventory,

                    payload.quantity,

                    'AVAILABLE_TO_UNAVAILABLE',

                    timestamp,

                );


            replaceMockEntity(

                db.receiptInventories,

                updatedInventory,

            );


            return {

                inventory:
                    updatedInventory,

                processedAt:
                    timestamp,

            };

        });

    }


    private assertInventoryPermission(
        user: AuthenticatedUser,
        manage: boolean,
    ): void {

        const requiredPermission =

            manage

                ? PERMISSIONS.RECEIPT_INVENTORY_MANAGE

                : PERMISSIONS.RECEIPT_INVENTORY_VIEW;

        if (

            user.role !== 'NGO' ||

            user.status !== 'ACTIVE' ||

            !user.emailVerified ||

            !user.permissions.includes(
                requiredPermission,
            )

        ) {

            throw new MockDatabaseError(

                API_ERROR_CODES.ACCESS_DENIED,

                'You are not authorized to access this inventory.',

                403,

            );

        }

    }


    private assertInventoryOwnership(
        user: AuthenticatedUser,
        inventory: FoodReceiptInventory,
    ): void {

        if (

            !user.ngoId ||

            user.ngoId !== inventory.ngoId

        ) {

            throw new MockDatabaseError(

                API_ERROR_CODES.RESOURCE_ACCESS_DENIED,

                'This inventory belongs to another organization.',

                403,

            );

        }

    }


    private assertEligibleNgo(
        db: MockDatabase,
        user: AuthenticatedUser,
    ): void {

        if (!user.ngoId) {

            throw new MockDatabaseError(

                API_ERROR_CODES.ACCESS_DENIED,

                'NGO profile is missing.',

                403,

            );

        }

        const ngo = requireMockEntity(

            db.ngos,

            user.ngoId,

            'NGO',

        );

        if (

            ngo.ownerUserId !== user.id ||

            ngo.status !== 'ACTIVE' ||

            ngo.verificationStatus !== 'APPROVED'

        ) {

            throw new MockDatabaseError(

                API_ERROR_CODES.NGO_NOT_VERIFIED,

                'An active verified NGO is required.',

                403,

            );

        }

    }

}


/**
 * Pure inventory transfer helper.
 *
 * Reserve, distribute and release operations
 * must be committed together with the associated
 * distribution record in a database transaction.
 */
export function transferMockInventoryQuantity(
    inventory: FoodReceiptInventory,
    quantity: Quantity,
    operation: MockInventoryTransfer,
    timestamp: string =
        new Date().toISOString(),
): FoodReceiptInventory {

    if (

        !hasValidReceiptInventory(
            inventory.quantities,
        ) ||

        !isPositiveQuantity(quantity) ||

        !hasSameMeasurementUnit(

            inventory.quantities.usable,

            quantity,

        )

    ) {

        throw new MockDatabaseError(

            API_ERROR_CODES.INVALID_DISTRIBUTION_QUANTITY,

            'Invalid inventory quantity.',

            400,

        );

    }


    const expiry = Date.parse(
        inventory.consumeBy,
    );

    const referenceTime = Date.parse(
        timestamp,
    );

    if (!Number.isFinite(referenceTime)) {

        throw new MockDatabaseError(

            API_ERROR_CODES.VALIDATION_ERROR,

            'Invalid operation timestamp.',

            400,

        );

    }


    const requiresUsableStock =

        operation === 'RESERVE' ||

        operation === 'DISTRIBUTE' ||

        operation === 'RELEASE';


    if (

        requiresUsableStock &&

        (
            !Number.isFinite(expiry) ||

            expiry <= referenceTime
        )

    ) {

        throw new MockDatabaseError(

            API_ERROR_CODES.RECEIPT_INVENTORY_EXPIRED,

            'The receipt inventory has expired.',

            409,

        );

    }


    const q = (
        value: number,
    ): Quantity => ({

        unit: quantity.unit,

        value,

    });


    const amount =
        quantity.value;

    let available =
        inventory.quantities.available.value;

    let reserved =
        inventory.quantities.reserved.value;

    let distributed =
        inventory.quantities.distributed.value;

    let unavailable =
        inventory.quantities.unavailable.value;


    function assertCapacity(
        current: number,
    ): void {

        if (amount > current) {

            throw new MockDatabaseError(

                API_ERROR_CODES.INSUFFICIENT_RECEIPT_INVENTORY,

                'Insufficient receipt inventory for this operation.',

                409,

            );

        }

    }


    switch (operation) {

        case 'RESERVE':

            assertCapacity(available);

            available -= amount;

            reserved += amount;

            break;


        case 'DISTRIBUTE':

            assertCapacity(reserved);

            reserved -= amount;

            distributed += amount;

            break;


        case 'RELEASE':

            assertCapacity(reserved);

            reserved -= amount;

            available += amount;

            break;


        case 'AVAILABLE_TO_UNAVAILABLE':

            assertCapacity(available);

            available -= amount;

            unavailable += amount;

            break;


        case 'RESERVED_TO_UNAVAILABLE':

            assertCapacity(reserved);

            reserved -= amount;

            unavailable += amount;

            break;


        default:

            throw new MockDatabaseError(

                API_ERROR_CODES.INVALID_REQUEST,

                'Unsupported inventory transfer operation.',

                400,

            );

    }


    const updatedInventory =
        updateMockVersionedEntity(

            inventory,

            {

                quantities: {

                    ...inventory.quantities,

                    available: q(available),

                    reserved: q(reserved),

                    distributed: q(distributed),

                    unavailable: q(unavailable),

                },

            },

            timestamp,

        );


    if (!hasValidReceiptInventory(

        updatedInventory.quantities,

    )) {

        throw new MockDatabaseError(

            API_ERROR_CODES.CONFLICT,

            'Receipt inventory accounting is inconsistent.',

            409,

        );

    }

    return updatedInventory;

}


/**
 * Pure helper for updating an individual
 * distribution's outstanding quantity.
 *
 * The corresponding receipt inventory
 * must be updated in the same transaction.
 */
export function transferMockDistributionQuantity(
    quantities: DistributionQuantities,
    quantity: Quantity,
    operation:
        | 'DISTRIBUTE'
        | 'RELEASE'
        | 'UNAVAILABLE',
): DistributionQuantities {

    if (

        !hasValidDistributionQuantities(
            quantities,
        ) ||

        !isPositiveQuantity(quantity) ||

        !hasSameMeasurementUnit(

            quantities.planned,

            quantity,

        ) ||

        quantity.value > quantities.outstanding.value

    ) {

        throw new MockDatabaseError(

            API_ERROR_CODES.DISTRIBUTION_QUANTITY_EXCEEDED,

            'Distribution quantity exceeds its outstanding stock.',

            409,

        );

    }

    const amount =
        quantity.value;

    const q = (
        value: number,
    ): Quantity => ({

        value,

        unit: quantity.unit,

    });


    const updated: DistributionQuantities = {

        ...quantities,

        outstanding: q(

            quantities.outstanding.value -

            amount,

        ),

        distributed: q(

            quantities.distributed.value +

            (
                operation === 'DISTRIBUTE'
                    ? amount
                    : 0
            ),

        ),

        released: q(

            quantities.released.value +

            (
                operation === 'RELEASE'
                    ? amount
                    : 0
            ),

        ),

        unavailable: q(

            quantities.unavailable.value +

            (
                operation === 'UNAVAILABLE'
                    ? amount
                    : 0
            ),

        ),

    };


    if (!hasValidDistributionQuantities(
        updated,
    )) {

        throw new MockDatabaseError(

            API_ERROR_CODES.CONFLICT,

            'Distribution quantity accounting is inconsistent.',

            409,

        );

    }

    return updated;

}