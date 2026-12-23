import { Component, Inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { CdkDragDrop, DragDropModule, moveItemInArray } from '@angular/cdk/drag-drop';

import { validateItems } from '../../../core/utils/game-rules';
import { nextItemName } from '../../../core/utils/item-names';

@Component({
  selector: 'app-settings-dialog',
  standalone: true,
  imports: [
    FormsModule,
    MatButtonModule,
    MatDialogModule,
    DragDropModule,
    MatFormFieldModule,
    MatInputModule
  ],
  templateUrl: './settings-dialog.component.html',
  styleUrl: './settings-dialog.component.scss'
})
export class SettingsDialogComponent {
  draft: string[];
  submitted = false;

  constructor(
    private dialogRef: MatDialogRef<SettingsDialogComponent, string[]>,
    @Inject(MAT_DIALOG_DATA) items: string[]
  ) {
    this.draft = [...items];
  }

  get error(): string {
    return this.submitted ? validateItems(this.draft) : '';
  }

  addItem(): void {
    this.draft.push(nextItemName(this.draft));
  }

  removeItem(index: number): void {
    this.draft.splice(index, 1);
  }

  move(from: number, to: number): void {
    moveItemInArray(this.draft, from, to);
  }

  drop(event: CdkDragDrop<string[]>): void {
    this.move(event.previousIndex, event.currentIndex);
  }

  save(): void {
    this.submitted = true;

    if (!this.error) {
      this.dialogRef.close(this.draft.map((name) => name.trim().normalize('NFC')));
    }
  }
}
