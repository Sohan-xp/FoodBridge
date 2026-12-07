import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';

import { AppConfigService } from './core/config/app-config.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {

  protected readonly config: AppConfigService =
    inject(AppConfigService);

}