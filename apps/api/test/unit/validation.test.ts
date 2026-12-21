import { accessCode, isoDateTime, optionalText, requiredText, slug } from '@foka-vote/shared';
import { describe, expect, it } from 'vitest';
import { z } from 'zod';
import { AppError } from '../../src/errors/app-error.js';
import { parseInput } from '../../src/lib/validation.js';

function thrownBy(action: () => unknown): unknown {
  try {
    action();
  } catch (error) {
    return error;
  }
  return undefined;
}

describe('parseInput', () => {
  const schema = z.object({ title: z.string(), count: z.number() });

  it('returns the parsed value', () => {
    expect(parseInput(schema, { title: 'a', count: 1 })).toEqual({ title: 'a', count: 1 });
  });

  it('throws a 400 with every issue in the details', () => {
    const error = thrownBy(() => parseInput(schema, { count: 'x' }));

    expect(error).toBeInstanceOf(AppError);
    expect(error).toMatchObject({ statusCode: 400, code: 'VALIDATION_FAILED' });
    expect((error as AppError).message).toMatch(/^title: /);
    expect((error as AppError).details).toMatchObject([{ path: 'title' }, { path: 'count' }]);
  });

  it('reports a problem with the whole input without a path', () => {
    const error = thrownBy(() => parseInput(schema, undefined)) as AppError;

    expect(error.message).not.toMatch(/^: /);
    expect(error.details).toEqual([{ path: '', message: error.message }]);
  });
});

describe('requiredText', () => {
  it('trims the text', () => {
    expect(requiredText.parse('  Foka  ')).toBe('Foka');
  });

  it.each([[''], ['   '], [null], [1]])('rejects %j', (value) => {
    expect(requiredText.safeParse(value).success).toBe(false);
  });
});

describe('optionalText', () => {
  it.each([
    ['  opis ', 'opis'],
    ['   ', null],
    ['', null],
    [null, null],
    [undefined, undefined],
  ])('turns %j into %j', (value, expected) => {
    expect(optionalText().parse(value)).toBe(expected);
  });

  it('rejects a non-string', () => {
    expect(optionalText().safeParse(1).success).toBe(false);
  });

  it('checks the length after trimming', () => {
    expect(optionalText(3).parse(' abc ')).toBe('abc');
    expect(optionalText(3).safeParse('abcd').success).toBe(false);
  });
});

describe('accessCode', () => {
  it.each([
    [' FOKA ', 'FOKA'],
    ['', null],
    [null, null],
    [undefined, undefined],
  ])('turns %j into %j', (value, expected) => {
    expect(accessCode.parse(value)).toBe(expected);
  });

  it.each([['   '], [1]])('rejects %j', (value) => {
    expect(accessCode.safeParse(value).success).toBe(false);
  });
});

describe('isoDateTime', () => {
  it.each([['2030-03-07T10:00:00.000Z'], ['2030-03-07T10:00:00+01:00']])('accepts %s', (value) => {
    expect(isoDateTime.parse(value)).toBe(value);
  });

  it.each([['2030'], ['March 7'], ['2030-03-07'], ['']])('rejects %j', (value) => {
    expect(isoDateTime.safeParse(value).success).toBe(false);
  });
});

describe('slug', () => {
  it('accepts lowercase words joined by single hyphens', () => {
    expect(slug.parse('nocne-miasto-2')).toBe('nocne-miasto-2');
  });

  it.each([['Nocne'], ['nocne--miasto'], ['-nocne'], ['nocne miasto']])('rejects %s', (value) => {
    expect(slug.safeParse(value).success).toBe(false);
  });
});
