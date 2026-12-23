import type { Round } from '../models/game.models';

const encoder = new TextEncoder();
const toHex = (bytes: Uint8Array): string =>
  Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('');

export async function hmacHex(keyHex: string, message: string): Promise<string> {
  if (!globalThis.crypto?.subtle) {
    throw new Error('Для HMAC нужен защищённый контекст: HTTPS или localhost.');
  }

  if (!/^[0-9a-f]{64}$/i.test(keyHex)) {
    throw new Error('Ключ должен состоять из 64 шестнадцатеричных символов.');
  }

  const keyBytes = new Uint8Array(keyHex.match(/../g)!.map((pair) => parseInt(pair, 16)));
  const key = await crypto.subtle.importKey(
    'raw',
    keyBytes,
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign']
  );

  return toHex(new Uint8Array(await crypto.subtle.sign('HMAC', key, encoder.encode(message))));
}

export async function createRound(items: string[]): Promise<Round> {
  if (items.length < 3 || items.length % 2 === 0 || items.some((item) => !item.trim())) {
    throw new Error('Для раунда нужно нечётное количество непустых элементов от трёх.');
  }

  if (!globalThis.crypto?.getRandomValues) {
    throw new Error('Безопасный генератор случайных чисел недоступен.');
  }

  const limit = Math.floor(0x100000000 / items.length) * items.length;
  const number = new Uint32Array(1);
  do {
    crypto.getRandomValues(number);
  } while (number[0] >= limit);
  const computer = items[number[0] % items.length];
  const key = toHex(crypto.getRandomValues(new Uint8Array(32)));

  return { computer, key, hmac: await hmacHex(key, computer) };
}
