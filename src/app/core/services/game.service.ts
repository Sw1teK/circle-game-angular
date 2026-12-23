import { Injectable } from '@angular/core';

import { GameResult, Round } from '../models/game.models';
import { createRound, hmacHex } from '../utils/crypto';
import { winner } from '../utils/game-rules';

@Injectable({
  providedIn: 'root'
})
export class GameService {
  items = ['Камень', 'Ножницы', 'Бумага'];
  round: Round | null = null;
  choice: string | null = null;
  error = '';
  verification = '';
  busy = true;
  verifying = false;
  private sequence = 0;

  get result(): GameResult | null {
    if (this.choice === null || !this.round) {
      return null;
    }

    return winner(this.items, this.choice, this.round.computer);
  }

  async newRound(): Promise<void> {
    const request = ++this.sequence;
    this.busy = true;
    this.verifying = false;
    this.round = null;
    this.choice = null;
    this.verification = '';
    this.error = '';

    try {
      const round = await createRound([...this.items]);

      if (request === this.sequence) {
        this.round = round;
      }
    } catch (error) {
      if (request === this.sequence) {
        this.error = this.errorMessage(error);
      }
    } finally {
      if (request === this.sequence) {
        this.busy = false;
      }
    }
  }

  choose(item: string): void {
    if (this.round && this.choice === null && !this.busy && this.items.includes(item)) {
      this.choice = item;
    }
  }

  async verify(): Promise<void> {
    if (!this.round || this.choice === null || this.verifying) {
      return;
    }

    const round = this.round;
    const request = this.sequence;
    this.verifying = true;
    this.verification = '';

    try {
      const actual = await hmacHex(round.key, round.computer);

      if (request === this.sequence) {
        this.verification =
          actual === round.hmac
            ? 'HMAC совпадает. Ход соответствует опубликованной фиксации.'
            : 'HMAC не совпадает. Проверка не пройдена.';
      }
    } catch (error) {
      if (request === this.sequence) {
        this.verification = this.errorMessage(error);
      }
    } finally {
      if (request === this.sequence) {
        this.verifying = false;
      }
    }
  }

  private errorMessage(error: unknown): string {
    return error instanceof Error ? error.message : 'Произошла неизвестная ошибка.';
  }
}
