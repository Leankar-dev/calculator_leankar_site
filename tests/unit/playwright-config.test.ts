import { readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import config from '../../playwright.config';

const specs = readdirSync(new URL('../e2e/', import.meta.url));

describe('playwright projects', () => {
  it.each(config.projects!)('$name has at least one test file to run', ({ testMatch }) => {
    expect(specs.filter((file) => !(testMatch instanceof RegExp) || testMatch.test(file))).not.toEqual([]);
  });
});
