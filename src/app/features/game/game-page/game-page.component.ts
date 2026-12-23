import { Component, OnInit } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { MatToolbarModule } from '@angular/material/toolbar';

import { GameService } from '../../../core/services/game.service';
import { FairPlayComponent } from '../fair-play/fair-play.component';
import { GameAssistantComponent } from '../game-assistant/game-assistant.component';
import { GameBoardComponent } from '../game-board/game-board.component';
import { GameRulesComponent } from '../game-rules/game-rules.component';
import { SettingsDialogComponent } from '../settings-dialog/settings-dialog.component';

@Component({
  selector: 'app-game-page',
  standalone: true,
  imports: [
    MatButtonModule,
    MatToolbarModule,
    FairPlayComponent,
    GameAssistantComponent,
    GameBoardComponent,
    GameRulesComponent
  ],
  templateUrl: './game-page.component.html',
  styleUrl: './game-page.component.scss'
})
export class GamePageComponent implements OnInit {
  constructor(
    public gameService: GameService,
    private dialog: MatDialog
  ) {}

  ngOnInit(): void {
    void this.gameService.newRound();
  }

  openSettings(): void {
    this.dialog
      .open<SettingsDialogComponent, string[], string[]>(SettingsDialogComponent, {
        data: this.gameService.items,
        width: '680px',
        maxWidth: '96vw',
        maxHeight: '90dvh',
        autoFocus: 'first-tabbable'
      })
      .afterClosed()
      .subscribe((items) => {
        if (items) {
          this.gameService.items = items;
          void this.gameService.newRound();
        }
      });
  }
}
