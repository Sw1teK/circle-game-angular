import type { GameResult } from '../models/game.models';

export function winner(items: string[], player: string, computer: string): GameResult {
  const a = items.indexOf(player);
  const b = items.indexOf(computer);

  if (a < 0 || b < 0 || items.length < 3 || items.length % 2 === 0) {
    throw new Error('Некорректные данные раунда');
  }

  if (a === b) {
    return 'draw';
  }

  return (b - a + items.length) % items.length <= (items.length - 1) / 2 ? 'win' : 'lose';
}

export function validateItems(items: string[]): string {
  if (items.length < 3 || items.length % 2 === 0) {
    return 'Нужно нечётное количество элементов: не меньше трёх.';
  }

  if (items.some((name) => !name.trim())) {
    return 'Названия не должны быть пустыми.';
  }

  if (items.some((name) => name.trim().length > 40)) {
    return 'Название должно содержать не более 40 символов.';
  }

  if (
    new Set(items.map((name) => name.trim().normalize('NFC').toLocaleLowerCase('ru'))).size !==
    items.length
  ) {
    return 'Названия должны различаться.';
  }

  return '';
}
