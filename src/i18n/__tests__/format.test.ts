import { formatClock, formatDuration, formatFouls, formatPlayers, formatThemeMeta, parseDurationInput, parseMinutesInput } from '../format';

describe('format', () => {
  it('formats countdown clocks', () => {
    expect(formatClock(72_000)).toBe('1:12');
    expect(formatClock(20_000, { minDigits: 2 })).toBe('00:20');
    expect(formatClock(45 * 60_000, { minDigits: 2 })).toBe('45:00');
    expect(formatClock(500)).toBe('0:01');
    expect(formatClock(0)).toBe('0:00');
    expect(formatClock(-12_400)).toBe('+0:12');
    expect(formatClock(3_723_000)).toBe('1:02:03');
  });

  it('formats durations', () => {
    expect(formatDuration(45)).toBe('45 s');
    expect(formatDuration(60)).toBe('1 min');
    expect(formatDuration(90)).toBe('1 min 30');
    expect(formatDuration(3900)).toBe('1 h 05');
  });

  it('formats plurals and players', () => {
    expect(formatFouls(0)).toBe('0 faute');
    expect(formatFouls(2)).toBe('2 fautes');
    expect(formatPlayers(null)).toBe('Illimité');
    expect(formatPlayers(3)).toBe('3 joueurs / équipe');
    expect(formatThemeMeta({ nature: 'compared', players: 3, durationSec: 120 })).toBe('Comparé · 3 joueurs · 2 min');
  });

  it('parses typed durations', () => {
    expect(parseDurationInput('1:30')).toBe(90);
    expect(parseDurationInput('2')).toBe(120);
    expect(parseDurationInput('1,5')).toBe(90);
    expect(parseDurationInput('45s')).toBe(45);
    expect(parseDurationInput('abc')).toBeNull();
    expect(parseMinutesInput('45 min')).toBe(45);
    expect(parseMinutesInput('4h')).toBeNull();
  });
});
