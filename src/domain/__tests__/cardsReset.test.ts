import { resetCardsProgress } from '../cards';
import type { Card } from '../types';

const card = (id: string, status: Card['status'], playedDurationSec?: number): Card => ({
  id,
  theme: `Thème ${id}`,
  nature: 'compared',
  category: { kind: 'library', id: 'cat-free' },
  players: 3,
  durationSec: 120,
  status,
  sourceThemeId: null,
  ...(playedDurationSec === undefined ? {} : { playedDurationSec }),
});

describe('resetCardsProgress', () => {
  it('puts every card back to "todo" and clears the played duration', () => {
    const reset = resetCardsProgress([card('a', 'done', 95), card('b', 'playing'), card('c', 'caucus'), card('d', 'todo')]);
    expect(reset.map((c) => c.status)).toEqual(['todo', 'todo', 'todo', 'todo']);
    expect(reset.some((c) => 'playedDurationSec' in c)).toBe(false);
  });

  it('keeps the card content and order', () => {
    const [first] = resetCardsProgress([card('a', 'done', 95)]);
    expect(first).toMatchObject({ id: 'a', theme: 'Thème a', nature: 'compared', players: 3, durationSec: 120 });
  });

  it('does not modify the input', () => {
    const input = [card('a', 'done', 95)];
    resetCardsProgress(input);
    expect(input[0].status).toBe('done');
    expect(input[0].playedDurationSec).toBe(95);
  });
});
