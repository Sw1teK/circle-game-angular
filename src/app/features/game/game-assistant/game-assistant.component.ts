import {
  afterNextRender,
  Component,
  ElementRef,
  Injector,
  Input,
  OnChanges,
  SimpleChanges,
  ViewChild
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';

import { GameAssistantService } from '../../../core/services/game-assistant.service';

interface Message {
  role: 'user' | 'assistant';
  text: string;
}

@Component({
  selector: 'app-game-assistant',
  standalone: true,
  imports: [FormsModule, MatButtonModule, MatCardModule, MatFormFieldModule, MatInputModule],
  templateUrl: './game-assistant.component.html',
  styleUrl: './game-assistant.component.scss'
})
export class GameAssistantComponent implements OnChanges {
  @Input() items: string[] = [];
  @ViewChild('history') history?: ElementRef<HTMLDivElement>;
  question = '';
  messages: Message[] = [];
  updated = false;

  constructor(
    private assistantService: GameAssistantService,
    private injector: Injector
  ) {}

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['items']) {
      this.messages = [];
      this.question = '';
      this.updated = !changes['items'].firstChange;
    }
  }

  get examples(): string[] {
    if (this.items.length < 2) {
      return ['Как играть?', 'Какая стратегия лучше?'];
    }

    return [
      `Кто побеждает «${this.items[0]}»?`,
      `Побеждает ли «${this.items[0]}» элемент «${this.items[1]}»?`,
      'Какая стратегия лучше?'
    ];
  }

  ask(example?: string): void {
    const question = (example ?? this.question).trim().slice(0, 500);

    if (!question) {
      return;
    }

    this.messages.push(
      { role: 'user', text: question },
      { role: 'assistant', text: this.assistantService.answer(question, this.items) }
    );
    this.question = '';
    afterNextRender(
      () => {
        const history = this.history?.nativeElement;

        if (history) {
          history.scrollTop = history.scrollHeight;
        }
      },
      { injector: this.injector }
    );
  }
}
