import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { basicExpression, initialBasicState, pressBasicKey, type BasicState } from '@/calculator/basic';
import type { BasicKey, ScientificKey } from '@/calculator/keys';
import {
  initialScientificState,
  pressScientificKey,
  scientificExpression,
  type ScientificState,
} from '@/calculator/scientific';

interface Recording {
  keys: string;
  steps: string[];
}

const recordings: Record<'basic' | 'scientific', Recording[]> = JSON.parse(
  readFileSync(new URL('../fixtures/parity.json', import.meta.url), 'utf8'),
);

const describeBasic = (state: BasicState) => `${basicExpression(state)}|${state.error ?? state.text}`;

const describeScientific = (state: ScientificState) =>
  [
    scientificExpression(state),
    state.error ?? state.result,
    state.shift,
    state.angleMode,
    state.memory !== null,
  ].join('|');

function replay<State, Key>(
  { keys }: Recording,
  initial: State,
  press: (state: State, key: Key) => State,
  describeState: (state: State) => string,
): string[] {
  let state = initial;
  return keys.split(' ').map((key) => {
    state = press(state, key as Key);
    return describeState(state);
  });
}

const differences = (list: Recording[], run: (recording: Recording) => string[]) =>
  list
    .map((recording) => ({ keys: recording.keys, app: recording.steps, site: run(recording) }))
    .filter(({ app, site }) => app.join('\n') !== site.join('\n'));

describe('parity with the recorded app', () => {
  it('shows the same display after every key of the basic calculator', () => {
    const run = (recording: Recording) =>
      replay<BasicState, BasicKey>(recording, initialBasicState, pressBasicKey, describeBasic);

    expect(recordings.basic.length).toBeGreaterThan(400);
    expect(differences(recordings.basic, run)).toEqual([]);
  });

  it('shows the same display after every key of the scientific calculator', () => {
    const run = (recording: Recording) =>
      replay<ScientificState, ScientificKey>(recording, initialScientificState, pressScientificKey, describeScientific);

    expect(recordings.scientific.length).toBeGreaterThan(400);
    expect(differences(recordings.scientific, run)).toEqual([]);
  });
});
