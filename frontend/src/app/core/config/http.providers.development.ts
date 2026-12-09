/**
 * FoodBridge Development HTTP Providers
 *
 * Task: FE-005.14
 *
 * Selected exclusively by the Angular
 * development build configuration.
 */

import type {
    EnvironmentProviders,
} from '@angular/core';

import {
    provideHttpClient,
    withInterceptors,
} from '@angular/common/http';

import {
    apiErrorInterceptor,
} from '../interceptors/api-error.interceptor';

import {
    authorizationInterceptor,
} from '../interceptors/authorization.interceptor';

import {
    mockApiInterceptor,
} from '../../mocks/interceptors';


export function provideFoodBridgeHttp():
    EnvironmentProviders {

    return provideHttpClient(

        withInterceptors([

            apiErrorInterceptor,

            authorizationInterceptor,

            mockApiInterceptor,

        ]),

    );

}
