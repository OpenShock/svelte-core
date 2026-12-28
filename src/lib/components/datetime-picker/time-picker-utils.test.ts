import { Time } from '@internationalized/date';
import { describe, expect, it } from 'vitest';
import {
  convert12HourTo24Hour,
  display12HourValue,
  getArrowByType,
  getDateByType,
  getTypedValue,
  getValidMinuteOrSecond,
  setDateByType,
} from './time-picker-utils';

describe('getTypedValue', () => {
  it('clamps minutes and seconds to 59, not 60', () => {
    expect(getTypedValue('00', '6', false, 'minutes')).toBe('59');
    expect(getTypedValue('00', '9', false, 'seconds')).toBe('59');
    expect(getTypedValue('60', '7', true, 'minutes')).toBe('59');
  });

  it('replaces the tens digit first, then the ones digit', () => {
    expect(getTypedValue('00', '4', false, 'minutes')).toBe('40');
    expect(getTypedValue('40', '2', true, 'minutes')).toBe('42');
  });

  it('clamps hours to 0-23 and 12-hour values to 1-12', () => {
    expect(getTypedValue('00', '3', false, 'hours')).toBe('23');
    expect(getTypedValue('00', '0', false, '12hours')).toBe('01');
    expect(getTypedValue('11', '9', true, '12hours')).toBe('12');
  });
});

describe('getArrowByType', () => {
  it('wraps minutes and seconds between 59 and 00', () => {
    expect(getArrowByType('59', 1, 'minutes')).toBe('00');
    expect(getArrowByType('00', -1, 'minutes')).toBe('59');
    expect(getArrowByType('59', 1, 'seconds')).toBe('00');
    expect(getArrowByType('00', -1, 'seconds')).toBe('59');
    expect(getArrowByType('30', 1, 'minutes')).toBe('31');
  });

  it('wraps hours between 23 and 00', () => {
    expect(getArrowByType('23', 1, 'hours')).toBe('00');
    expect(getArrowByType('00', -1, 'hours')).toBe('23');
  });

  it('wraps 12-hour values between 12 and 01', () => {
    expect(getArrowByType('12', 1, '12hours')).toBe('01');
    expect(getArrowByType('01', -1, '12hours')).toBe('12');
  });
});

describe('getValidMinuteOrSecond', () => {
  it('pads and clamps to 00-59', () => {
    expect(getValidMinuteOrSecond('7')).toBe('07');
    expect(getValidMinuteOrSecond('60')).toBe('59');
    expect(getValidMinuteOrSecond('abc')).toBe('00');
  });
});

describe('setDateByType / getDateByType', () => {
  it('round-trips each field', () => {
    let t = new Time(0, 0, 0);
    t = setDateByType(t, '13', 'hours');
    t = setDateByType(t, '37', 'minutes');
    t = setDateByType(t, '59', 'seconds');
    expect(t.toString()).toBe('13:37:59');
    expect(getDateByType(t, 'hours')).toBe('13');
    expect(getDateByType(t, 'minutes')).toBe('37');
    expect(getDateByType(t, 'seconds')).toBe('59');
  });

  it('never stores minute or second 60', () => {
    const t = setDateByType(new Time(0, 0, 0), '60', 'minutes');
    expect(t.minute).toBe(59);
  });

  it('converts 12-hour input using the period', () => {
    expect(setDateByType(new Time(0, 0), '12', '12hours', 'AM').hour).toBe(0);
    expect(setDateByType(new Time(0, 0), '03', '12hours', 'PM').hour).toBe(15);
    expect(setDateByType(new Time(5, 0), '03', '12hours').hour).toBe(5);
  });
});

describe('12-hour helpers', () => {
  it('convert12HourTo24Hour', () => {
    expect(convert12HourTo24Hour(12, 'AM')).toBe(0);
    expect(convert12HourTo24Hour(12, 'PM')).toBe(12);
    expect(convert12HourTo24Hour(1, 'PM')).toBe(13);
  });

  it('display12HourValue covers every hour', () => {
    const expected = [12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
    for (let h = 0; h < 24; h++) {
      expect(Number(display12HourValue(h))).toBe(expected[h]);
    }
  });
});
