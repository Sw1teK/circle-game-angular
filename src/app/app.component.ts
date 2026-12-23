import { Component } from '@angular/core';

import { GamePageComponent } from './features/game/game-page/game-page.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [GamePageComponent],
  templateUrl: './app.component.html',
  styleUrl: './app.component.scss'
})
export class AppComponent {}
