/**
 * FoodBridge Access Token Store
 *
 * Task: FE-005.12
 *
 * Access tokens remain in application memory.
 */

import {
    Injectable,
    signal,
    computed,
} from '@angular/core';

import type {
    AccessTokenResponse,
} from '../models';


export interface StoredAccessToken {

    readonly accessToken: string;

    readonly tokenType: 'Bearer';

    readonly expiresAt: string;

}


@Injectable({
    providedIn: 'root',
})
export class AccessTokenStore {

    private readonly tokenState =
        signal<StoredAccessToken | null>(
            null,
        );


    /**
     * Readonly reactive token state.
     */
    readonly token =
        this.tokenState.asReadonly();


    /**
     * Indicates whether a token is stored.
     *
     * Does not guarantee that it is unexpired.
     */
    readonly hasToken = computed(
        () => this.tokenState() !== null,
    );


    /**
     * Stores a newly issued access token.
     *
     * Refresh tokens are never stored here.
     */
    setToken(
        response: AccessTokenResponse,
    ): void {

        if (

            typeof response.accessToken !== 'string' ||

            !response.accessToken.trim() ||

            /\s/.test(response.accessToken) ||

            response.tokenType !== 'Bearer' ||

            !Number.isFinite(
                Date.parse(response.expiresAt),
            ) ||

            Date.parse(response.expiresAt) <=
            Date.now()

        ) {

            throw new Error(
                'Invalid or expired access token response.',
            );

        }


        this.tokenState.set(

            Object.freeze({

                accessToken:
                    response.accessToken,

                tokenType:
                    response.tokenType,

                expiresAt:
                    response.expiresAt,

            }),

        );

    }


    /**
     * Returns the stored token value.
     *
     * The token may already be expired.
     */
    getAccessToken(): string | null {

        return this.tokenState()
            ?.accessToken ?? null;

    }


    /**
     * Returns only a currently unexpired token.
     */
    getValidAccessToken(
        now: number = Date.now(),
    ): string | null {

        if (this.isExpired(now)) {

            return null;

        }

        return this.getAccessToken();

    }


    /**
     * Returns the current token snapshot.
     */
    getSnapshot():
        StoredAccessToken | null {

        return this.tokenState();

    }


    /**
     * Determines whether an access token
     * is missing or expired.
     */
    isExpired(
        now: number = Date.now(),
    ): boolean {

        const current =
            this.tokenState();


        if (!current) {

            return true;

        }


        return Date.parse(

            current.expiresAt,

        ) <= now;

    }


    /**
     * Remaining lifetime in whole seconds.
     */
    getRemainingSeconds(
        now: number = Date.now(),
    ): number {

        const current =
            this.tokenState();


        if (!current) {

            return 0;

        }


        return Math.max(

            0,

            Math.floor(

                (
                    Date.parse(current.expiresAt) -
                    now
                ) / 1000,

            ),

        );

    }


    /**
     * Checks whether the current access token
     * is approaching expiration.
     */
    shouldRefresh(
        thresholdSeconds: number = 60,
        now: number = Date.now(),
    ): boolean {

        return (

            this.hasToken() &&

            this.getRemainingSeconds(now) <=
            thresholdSeconds

        );

    }


    /**
     * Removes the stored access token.
     */
    clear(): void {

        this.tokenState.set(null);

    }

}