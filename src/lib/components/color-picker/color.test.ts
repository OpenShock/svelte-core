import { describe, expect, it } from 'vitest';
import { formatColor, hasExplicitAlpha, parseColor, setChannelValue } from './color.js';

describe('parseColor and formatColor', () => {
  it.each(['#000000', '#ffffff', '#e14a6d', '#3b82f6', '#80808040'])('keeps %s', (hex) => {
    expect(formatColor(parseColor(hex)!, 'hex')).toBe(hex);
  });

  it.each([
    ['#ABC', '#aabbcc'],
    ['e14a6d', '#e14a6d'],
    [' rgb(225, 74, 109) ', '#e14a6d'],
    ['rgb(255 0 0 / 50%)', '#ff000080'],
    ['hsl(120 100% 50%)', '#00ff00'],
    ['hsb(240 100% 100%)', '#0000ff'],
  ])('reads %s', (text, hex) => {
    expect(formatColor(parseColor(text)!, 'hex')).toBe(hex);
  });

  it.each(['', undefined, '#12345', 'red', 'rgb(1 2)'])('refuses %s', (text) => {
    expect(parseColor(text)).toBeUndefined();
  });

  it('writes the other formats', () => {
    const red = parseColor('#ff0000')!;
    expect(formatColor(red, 'rgb')).toBe('rgb(255 0 0)');
    expect(formatColor(red, 'hsl')).toBe('hsl(0 100% 50%)');
    expect(formatColor({ ...red, a: 0.5 }, 'hsb')).toBe('hsb(0 100% 100% / 0.5)');
  });
});

it('knows whether an alpha was given', () => {
  expect(hasExplicitAlpha('#ff0000')).toBe(false);
  expect(hasExplicitAlpha('#ff0000ff')).toBe(true);
  expect(hasExplicitAlpha('rgb(0 0 0 / 1)')).toBe(true);
});

it('changes one channel and keeps the rest', () => {
  expect(formatColor(setChannelValue(parseColor('#102030')!, 'rgb', 1, 255), 'hex')).toBe(
    '#10ff30'
  );
});
