import { describe, it, expect } from 'vitest';
import { dateKey, dayKeys, num, shape, DAYS } from './utils.js';

const keys = dayKeys();
const today = keys[6];
const base = () => ({
  me: { bio: null, age: null, height_cm: 170, weight_kg: 65 },
  goals: { calories: 2200, water_ml: 2500, sleep_hours: '8', weekly_active_min: 240 },
  workouts: [], meals: [], water: [], sleep: []
});

describe('date helpers', () => {
  it('formats a date as YYYY-MM-DD', () => {
    expect(dateKey(new Date(2026, 0, 5))).toBe('2026-01-05');
  });
  it('gives 7 days ending today', () => {
    expect(keys).toHaveLength(7);
    expect(DAYS).toHaveLength(7);
    expect(today).toBe(dateKey(new Date()));
  });
  it('num keeps blanks blank and converts the rest', () => {
    expect(num(null)).toBe('');
    expect(num('')).toBe('');
    expect(num('12.5')).toBe(12.5);
    expect(num(0)).toBe(0);
  });
});

describe('shape', () => {
  it('maps goals and profile, handling empty profile fields', () => {
    const d = shape(base());
    expect(d.goals).toEqual({ cal: 2200, water: 2500, sleep: 8, workouts: 240 });
    expect(d.profile).toEqual({ bio: '', age: '', height: 170, weight: 65 });
  });

  it('adds up water per day and keeps the last entry id for today', () => {
    const raw = base();
    raw.water = [
      { id: 3, amount_ml: 250, logged_on: today },
      { id: 2, amount_ml: 500, logged_on: today },
      { id: 1, amount_ml: 1000, logged_on: keys[4] }
    ];
    const d = shape(raw);
    expect(d.water[6]).toBe(750);
    expect(d.water[4]).toBe(1000);
    expect(d.water[0]).toBe(0);
    expect(d.lastWaterId).toBe(3);
  });

  it('has no last water id when nothing was logged today', () => {
    const raw = base();
    raw.water = [{ id: 1, amount_ml: 250, logged_on: keys[3] }];
    expect(shape(raw).lastWaterId).toBeUndefined();
  });

  it('places sleep hours on the right day', () => {
    const raw = base();
    raw.sleep = [{ hours: '7.5', logged_on: today }, { hours: 6, logged_on: keys[5] }];
    const d = shape(raw);
    expect(d.sleep[6]).toBe(7.5);
    expect(d.sleep[5]).toBe(6);
  });

  it('keeps only today\'s meals and converts macros to numbers', () => {
    const raw = base();
    raw.meals = [
      { id: 1, name: 'Today', calories: 400, protein_g: '30.0', carbs_g: 40, fat_g: 10, logged_on: today },
      { id: 2, name: 'Yesterday', calories: 500, protein_g: 0, carbs_g: 0, fat_g: 0, logged_on: keys[5] }
    ];
    const d = shape(raw);
    expect(d.meals).toHaveLength(1);
    expect(d.meals[0]).toEqual({ id: 1, name: 'Today', cal: 400, p: 30, c: 40, f: 10 });
  });

  it('maps workouts to a day index and drops ones outside the week', () => {
    const raw = base();
    raw.workouts = [
      { id: 1, activity: 'Run', minutes: 30, calories: 250, logged_on: keys[2] },
      { id: 2, activity: 'Old', minutes: 10, calories: 50, logged_on: '2000-01-01' }
    ];
    const d = shape(raw);
    expect(d.workouts).toEqual([{ id: 1, day: 2, type: 'Run', min: 30, cal: 250 }]);
  });
});
