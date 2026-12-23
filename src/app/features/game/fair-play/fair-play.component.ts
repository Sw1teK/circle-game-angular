import { MatCardModule } from '@angular/material/card';
import { Component, EventEmitter, Input, Output } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';

import type { Round } from '../../../core/models/game.models';

@Component({
  selector: 'app-fair-play',
  standalone: true,
  imports: [MatCardModule, MatButtonModule],
  templateUrl: './fair-play.component.html',
  styleUrl: './fair-play.component.scss'
})
export class FairPlayComponent {
  @Input() round: Round | null = null;
  @Input() revealed = false;
  @Input() busy = false;
  @Input() verification = '';
  @Input() verifying = false;
  @Output() verifyRequested = new EventEmitter<void>();
}
