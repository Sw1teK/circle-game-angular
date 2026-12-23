import { MatCardModule } from '@angular/material/card';
import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-game-rules',
  standalone: true,
  imports: [MatCardModule],
  templateUrl: './game-rules.component.html',
  styleUrl: './game-rules.component.scss'
})
export class GameRulesComponent {
  @Input() items: string[] = [];

  get half(): number {
    return Math.floor(this.items.length / 2);
  }

  beats(index: number): string {
    return Array.from(
      { length: this.half },
      (_, n) => this.items[(index + n + 1) % this.items.length]
    ).join(', ');
  }
}
