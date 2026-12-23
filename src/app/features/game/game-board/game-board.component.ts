import { MatCardModule } from '@angular/material/card';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';

import { GameResult } from '../../../core/models/game.models';

@Component({
  selector: 'app-game-board',
  standalone: true,
  imports: [MatCardModule, MatButtonModule],
  templateUrl: './game-board.component.html',
  styleUrl: './game-board.component.scss'
})
export class GameBoardComponent {
  @Input() items: string[] = [];
  @Input() choice: string | null = null;
  @Input() computer: string | null = null;
  @Input() result: GameResult | null = null;
  @Input() busy = false;
  @Input() ready = false;
  @Input() error = '';
  @Output() selected = new EventEmitter<string>();
  @Output() restart = new EventEmitter<void>();
  readonly resultText = { win: 'Вы победили!', lose: 'Победил компьютер', draw: 'Ничья' };
}
