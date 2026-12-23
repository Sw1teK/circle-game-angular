export type GameResult = 'win' | 'lose' | 'draw';

export interface Round {
  computer: string;
  key: string;
  hmac: string;
}
