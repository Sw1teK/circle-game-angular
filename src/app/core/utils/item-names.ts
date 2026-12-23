const names = [
  'Осирис',
  'Огонь',
  'Борг',
  'Дракон',
  'Комета',
  'Феникс',
  'Океан',
  'Ветер',
  'Гром',
  'Лотос',
  'Орион',
  'Сапфир',
  'Атлас',
  'Сокол',
  'Рассвет',
  'Туман'
];
const adjectives = [
  'Лунный',
  'Звёздный',
  'Огненный',
  'Золотой',
  'Ледяной',
  'Тихий',
  'Древний',
  'Небесный'
];
const normalize = (name: string): string => name.trim().normalize('NFC').toLocaleLowerCase('ru');

export function nextItemName(items: string[]): string {
  const used = new Set(items.map(normalize));
  const available = names.filter((name) => !used.has(normalize(name)));

  if (available.length) {
    return available[Math.floor(Math.random() * available.length)];
  }

  for (let depth = 1; ; depth++) {
    const candidates = names.flatMap((name) =>
      adjectives.map((adjective) => `${adjective} ${name}${depth === 1 ? '' : ` · ${depth}`}`)
    );
    const free = candidates.filter((name) => !used.has(normalize(name)));

    if (free.length) {
      return free[Math.floor(Math.random() * free.length)];
    }
  }
}
