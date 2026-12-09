/**
 * FoodBridge Authorization Interceptor
 *
 * Task: FE-005.12
 */

import {
    inject,
} from '@angular/core';

import type {
    HttpInterceptorFn,
} from '@angular/common/http';

import {
    AppConfigService,
} from '../config/app-config.service';

import {
    AccessTokenStore,
} from '../auth/access-token.store';

import {
    API_SKIP_AUTH,
} from '../services/api/api-context.tokens';

import {
    isFoodBridgeApiUrl,
} from '../services/api/api-url.utils';


export const authorizationInterceptor:
    HttpInterceptorFn = (

        request,

        next,

    ) => {

        const config =
            inject(AppConfigService);


        /**
         * Never attach FoodBridge credentials
         * to unrelated requests.
         */
        const isApiRequest =
            isFoodBridgeApiUrl(

                request.url,

                config.apiBaseUrl,

                window.location.origin,

            );


        if (!isApiRequest) {

            return next(request);

        }


        /**
         * Public authentication operations
         * can explicitly skip authorization.
         */
        if (request.context.get(
            API_SKIP_AUTH,
        )) {

            return next(

                request.clone({

                    headers:
                        request.headers.delete(
                            'Authorization',
                        ),

                }),

            );

        }


        /**
         * Preserve an explicitly provided
         * Authorization header.
         */
        if (request.headers.has(
            'Authorization',
        )) {

            return next(request);

        }


        const tokenStore =
            inject(AccessTokenStore);


        /**
         * Keep the expired token available
         * for server-side expiration handling.
         *
         * The API can return TOKEN_EXPIRED,
         * which our future refresh coordinator
         * will handle.
         */
        const accessToken =
            tokenStore.getAccessToken();


        if (!accessToken) {

            return next(request);

        }


        const authorizedRequest =
            request.clone({

                setHeaders: {

                    Authorization:
                        `Bearer ${accessToken}`,

                },

            });


        return next(
            authorizedRequest,
        );

    };