import {
    ChangeDetectionStrategy,
    Component,
    inject
} from '@angular/core';

import {
    ThemeService
} from '../../../core/services/theme/theme.service';

import {
    type ThemePreference
} from '../../../core/models/theme/theme.model';


interface ThemeOption {

    readonly value: ThemePreference;

    readonly label: string;

}


@Component({

    selector: 'fb-theme-switcher',

    standalone: true,

    templateUrl: './theme-switcher.html',

    changeDetection: ChangeDetectionStrategy.OnPush

})
export class ThemeSwitcher {

    readonly theme = inject(ThemeService);


    readonly options: readonly ThemeOption[] = [

        {
            value: 'light',
            label: 'Light'
        },

        {
            value: 'dark',
            label: 'Dark'
        },

        {
            value: 'system',
            label: 'System'
        }

    ];


    selectTheme(
        preference: ThemePreference
    ): void {

        this.theme.setPreference(preference);

    }

}
