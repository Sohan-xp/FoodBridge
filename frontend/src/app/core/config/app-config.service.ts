import { Injectable } from '@angular/core';

import { environment } from '../../../environments/environment';

import type {
    AppEnvironment,
    EnvironmentName,
    FeatureFlags,
} from '../../../environments/environment.model';

@Injectable({
    providedIn: 'root',
})
export class AppConfigService {

    private readonly config: AppEnvironment = environment;

    get appName(): string {
        return this.config.appName;
    }

    get appVersion(): string {
        return this.config.appVersion;
    }

    get environmentName(): EnvironmentName {
        return this.config.environmentName;
    }

    get isProduction(): boolean {
        return this.config.production;
    }

    get apiBaseUrl(): string {
        return this.config.apiBaseUrl;
    }

    get useMockApi(): boolean {
        return this.config.useMockApi;
    }

    get enableDebugLogs(): boolean {
        return this.config.enableDebugLogs;
    }

    get apiTimeout(): number {
        return this.config.apiTimeout;
    }

    get features(): Readonly<FeatureFlags> {
        return { ...this.config.features };
    }

    isFeatureEnabled(feature: keyof FeatureFlags): boolean {
        return this.config.features[feature];
    }

    getApiUrl(endpoint: string): string {
        const baseUrl = this.config.apiBaseUrl.replace(/\/+$/, '');

        const normalizedEndpoint = endpoint.replace(/^\/+/, '');

        return `${baseUrl}/${normalizedEndpoint}`;
    }

    getConfiguration(): Readonly<AppEnvironment> {
        return {
            ...this.config,
            features: { ...this.config.features },
        };
    }
}