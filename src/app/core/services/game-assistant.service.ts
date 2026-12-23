import { Injectable } from '@angular/core';

import { winner } from '../utils/game-rules';

interface ElementMention {
  name: string;
  start: number;
  end: number;
  exact: boolean;
  alternatives?: string[];
}

const normalize = (text: string): string =>
  text.normalize('NFC').toLocaleLowerCase('ru').replace(/ё/g, 'е').replace(/\s+/g, ' ').trim();
const escapeRegex = (text: string): string => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const quote = (name: string): string => `«${name}»`;
const list = (items: string[]): string => items.map(quote).join(', ');
const winVerb = /побежд|побед|обыгр|выигр|бьет|бьют|сильнее|лучше против/;
const loseVerb = /проигр|уступ|слабее/;

function wordForms(word: string): string[] {
  const irregular: Record<string, string[]> = {
    камень: ['камня', 'камню', 'камнем', 'камне'],
    ножницы: ['ножниц', 'ножницам', 'ножницами', 'ножницах'],
    бумага: ['бумаги', 'бумагу', 'бумаге', 'бумагой'],
    огонь: ['огня', 'огню', 'огнем', 'огне']
  };

  if (irregular[word]) {
    return [word, ...irregular[word]];
  }

  if (word.length < 3 || !/^[а-я]+$/.test(word)) {
    return [word];
  }

  let variants: string[] = [];

  if (/(ый|ой|ий)$/.test(word)) {
    const stem = word.slice(0, -2);
    variants = ['ого', 'ому', 'ым', 'ом', 'его', 'ему', 'им', 'ем'].map((ending) => stem + ending);
  } else {
    const stem = word.slice(0, -1);

    if (word.endsWith('а')) {
      variants = [/[гкхжчшщ]$/.test(stem) ? 'и' : 'ы', 'у', 'е', 'ой'].map(
        (ending) => stem + ending
      );
    } else if (word.endsWith('я')) {
      variants = ['и', 'ю', 'е', 'ей'].map((ending) => stem + ending);
    } else if (/[йь]$/.test(word)) {
      variants = ['я', 'ю', 'ем', 'е', 'и', 'ью'].map((ending) => stem + ending);
    } else if (/[бвгджзклмнпрстфхцчшщ]$/.test(word)) {
      variants = ['а', 'у', 'ом', 'е'].map((ending) => word + ending);
    }
  }

  return [word, ...variants];
}

function findMentions(question: string, items: string[]): ElementMention[] {
  const matches: ElementMention[] = [];

  for (const name of items) {
    const canonical = normalize(name);
    const forms = canonical
      .split(' ')
      .map((word) => `(?:${wordForms(word).map(escapeRegex).join('|')})`)
      .join('\\s+');
    const pattern = new RegExp(`(?<![\\p{L}\\p{N}])${forms}(?![\\p{L}\\p{N}])`, 'gu');

    for (const match of question.matchAll(pattern)) {
      matches.push({
        name,
        start: match.index,
        end: match.index + match[0].length,
        exact: match[0] === canonical
      });
    }
  }

  matches.sort((a, b) => Number(b.exact) - Number(a.exact) || b.end - b.start - (a.end - a.start));
  const chosen: ElementMention[] = [];

  for (const match of matches) {
    const overlap = chosen.find((other) => match.start < other.end && match.end > other.start);

    if (!overlap) {
      chosen.push(match);
    } else if (
      overlap.start === match.start &&
      overlap.end === match.end &&
      overlap.exact === match.exact &&
      overlap.name !== match.name
    ) {
      overlap.alternatives = [...(overlap.alternatives ?? [overlap.name]), match.name];
    }
  }

  return chosen.sort((a, b) => a.start - b.start);
}

@Injectable({
  providedIn: 'root'
})
export class GameAssistantService {
  answer(rawQuestion: string, items: string[]): string {
    const question = normalize(rawQuestion);

    if (!question) {
      return 'Напишите вопрос о правилах, элементах или стратегии.';
    }

    if (items.length < 3 || items.length % 2 === 0) {
      return 'Сначала сохраните допустимый набор: нечётное количество элементов от трёх.';
    }

    const mentions = findMentions(question, items);
    const literalQuestion = rawQuestion
      .normalize('NFC')
      .toLocaleLowerCase('ru')
      .replace(/\s+/g, ' ')
      .trim();

    for (const mention of mentions) {
      if (!mention.alternatives) {
        continue;
      }

      const literal = literalQuestion.slice(mention.start, mention.end);
      const exact = mention.alternatives.filter(
        (name) => name.normalize('NFC').toLocaleLowerCase('ru') === literal
      );

      if (exact.length === 1) {
        mention.name = exact[0];
      } else {
        return `Это название может относиться к нескольким элементам: ${list(mention.alternatives)}. Укажите точное название в кавычках.`;
      }
    }

    let intentQuestion = question;

    for (const mention of [...mentions].reverse()) {
      intentQuestion =
        intentQuestion.slice(0, mention.start) +
        ' '.repeat(mention.end - mention.start) +
        intentQuestion.slice(mention.end);
    }

    const hasRelation =
      winVerb.test(intentQuestion) ||
      loseVerb.test(intentQuestion) ||
      /против|сравни| или | vs |кто .*победит/.test(intentQuestion);
    const half = (items.length - 1) / 2;

    for (const match of question.matchAll(/«([^»]+)»|"([^"]+)"|“([^”]+)”/gu)) {
      const named = match[1] ?? match[2] ?? match[3];
      const found =
        items.some((item) => normalize(item) === named) ||
        mentions.some(
          (mention) =>
            mention.start === match.index + 1 && mention.end === match.index + match[0].length - 1
        );
      const insideLiteralName = mentions.some(
        (mention) =>
          mention.exact &&
          mention.start <= match.index &&
          mention.end >= match.index + match[0].length
      );

      if (!found && !insideLiteralName) {
        return `Элемента ${quote(named)} нет в текущем наборе. Сейчас доступны: ${list(items)}.`;
      }
    }

    if (hasRelation && mentions.length >= 2) {
      if (mentions.length > 2) {
        return 'Для сравнения укажите два элемента. Например: «Побеждает ли Бумага Камень?»';
      }

      const [first, second] = mentions.map((mention) => mention.name);
      const outcome = winner(items, first, second);

      if (outcome === 'draw') {
        return `Оба выбрали ${quote(first)} — это ничья.`;
      }

      return outcome === 'win'
        ? `${quote(first)} побеждает ${quote(second)} по текущим правилам.`
        : `${quote(second)} побеждает ${quote(first)} по текущим правилам.`;
    }

    if (hasRelation && mentions.length === 1) {
      const mention = mentions[0];

      if (/(?:^|\s)ли(?:\s|$)/u.test(intentQuestion)) {
        return `Для сравнения укажите второй элемент из текущего набора: ${list(items)}.`;
      }

      if (!/кто|кого|кому|чему|что|чем|како|каки|кака/.test(intentQuestion)) {
        return `Для сравнения укажите два текущих элемента: ${list(items)}.`;
      }

      const outgoingQuestion = /кого|что именно/.test(intentQuestion);
      const incomingQuestion = /кто|како[йея]|какие|чем/.test(intentQuestion);
      const loses = loseVerb.test(intentQuestion);
      let incoming: boolean;

      if (loses) {
        incoming =
          /кому|чему/.test(intentQuestion) ||
          (!incomingQuestion && !/что (?:проигр|слабее|уступ)/.test(intentQuestion));
      } else {
        incoming =
          !outgoingQuestion &&
          (incomingQuestion ||
            mention.start >
              (intentQuestion.search(winVerb) < 0 ? 0 : intentQuestion.search(winVerb)));
      }

      if (/против|чем играть|что выбрать/.test(intentQuestion)) {
        incoming = true;
      }

      if (/не\s+(?:побежд|побед|обыгр|выигр|проигр|уступ)/.test(intentQuestion)) {
        const opponents = items.filter(
          (item) => winner(items, item, mention.name) !== (incoming ? 'win' : 'lose')
        );

        return `${quote(mention.name)} не ${incoming ? 'проигрывает' : 'побеждает'}: ${list(opponents)}. Одинаковый выбор считается ничьей.`;
      }

      const opponents = items.filter(
        (item) => winner(items, item, mention.name) === (incoming ? 'win' : 'lose')
      );

      return incoming
        ? `${quote(mention.name)} побеждают: ${list(opponents)}.`
        : `${quote(mention.name)} побеждает: ${list(opponents)}.`;
    }

    if (
      /стратег|тактик|выбрать|выбират|как (?:мне )?(?:выигр|побед)|лучши[йяе]|лучше|шанс|вероятност|самый сильный|самое сильное|оптималь|выгодн|побеждает всех|всех побеждает/.test(
        intentQuestion
      )
    ) {
      const percent = new Intl.NumberFormat('ru', { maximumFractionDigits: 2 }).format(
        100 / items.length
      );
      const winPercent = new Intl.NumberFormat('ru', { maximumFractionDigits: 2 }).format(
        (100 * half) / items.length
      );

      return `Лучшего элемента нет: каждый побеждает половину остальных (${half}) и проигрывает другой половине (${half}). Выбирайте случайно и равновероятно: каждый из ${items.length} вариантов с вероятностью 1/${items.length} (≈ ${percent}%). Против равномерного случайного выбора компьютера любой ваш элемент даёт одинаковые шансы: победа ≈ ${winPercent}%, поражение ≈ ${winPercent}%, ничья ≈ ${percent}%. Гарантировать победу нельзя.`;
    }

    if (
      /сколько|список|какие (?:сейчас |текущие )?(?:элементы|варианты)|что (?:сейчас )?в игре|названия|набор/.test(
        intentQuestion
      )
    ) {
      return `Элементов в текущем наборе: ${items.length}. Порядок: ${list(items)}.`;
    }

    if (/правил|как (?:играть|это работает)|ничь|порядок|круг|кто кого/.test(intentQuestion)) {
      return `Элементы идут по кругу: ${list(items)}. Каждый побеждает следующие ${half} и проигрывает предыдущим ${half}; после последнего снова идёт первый. Одинаковый выбор даёт ничью. Перестановка в настройках меняет правила.`;
    }

    if (/настрой|переимен|добав|удали|перетас|измен/.test(intentQuestion)) {
      return 'Откройте «Настройки»: там можно переименовать, добавить или удалить элементы и изменить их порядок перетаскиванием или стрелками. Сохранить можно только нечётное количество от трёх с непустыми уникальными названиями.';
    }

    if (/hmac|честн|ключ|фиксац/.test(intentQuestion)) {
      return 'До вашего хода публикуется HMAC-SHA-256 выбора компьютера. После хода раскрываются элемент и ключ. В разделе «Ход под печатью» нажмите «Проверить HMAC», чтобы сравнить значение с опубликованным.';
    }

    if (/ход компьютер|что выбрал компьютер|что выберет компьютер|угада[йт]/.test(intentQuestion)) {
      return 'У меня нет доступа к закрытому ходу компьютера. Он раскрывается после вашего выбора. Могу объяснить правила или подсказать стратегию.';
    }

    if (mentions.length === 1) {
      const name = mentions[0].name;

      return `${quote(name)} побеждает: ${list(items.filter((item) => winner(items, name, item) === 'win'))}.\n${quote(name)} побеждают: ${list(items.filter((item) => winner(items, name, item) === 'lose'))}.`;
    }

    if (
      /^(?:привет|здравствуй|здравствуйте|помощь|что ты умеешь|помоги)[!?. ]*$/.test(intentQuestion)
    ) {
      return 'Я отвечаю по текущим правилам: кто кого побеждает, какие элементы участвуют и какую стратегию выбрать. Укажите название элемента — можно в кавычках.';
    }

    if (hasRelation) {
      return `Не удалось определить элементы для вопроса. Текущий набор: ${list(items)}. Используйте точные названия, например: ${quote(`Кто побеждает ${items[0]}?`)}.`;
    }

    return 'Могу помочь с элементами, правилами, настройками и стратегией. Например: «Какие сейчас элементы?», «Как играть?» или «Какая стратегия лучше?». Для вопроса об элементе укажите его название.';
  }
}
