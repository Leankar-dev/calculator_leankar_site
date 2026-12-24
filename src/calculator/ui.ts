import { prefersReducedMotion } from '@/lib/dom';
import { basicExpression, initialBasicState, pressBasicKey, type BasicErrorCode, type BasicState } from './basic';
import type { ScientificErrorCode } from './engine/errors';
import { resolveKey, type CalculatorName } from './keyboard';
import type { BasicKey, ScientificKey } from './keys';
import {
  initialScientificState,
  pressScientificKey,
  scientificExpression,
  type ScientificState,
} from './scientific';

interface Texts {
  errors: { basic: Record<BasicErrorCode, string>; scientific: Record<ScientificErrorCode, string> };
  result: string;
  shiftOnce: string;
  shiftLocked: string;
  tryOther: Record<CalculatorName, string>;
}

type AnyKey = BasicKey | ScientificKey;

const demoKeys = ['clear', '2', 'add', '2', 'multiply', '2', 'equals'] as const;
const demoInterval = 420;
const pressedTime = 130;
const holdTime = 500;

const wait = (time: number) => new Promise((resolve) => setTimeout(resolve, time));

export function mountCalculator(root: HTMLElement): void {
  const find = <E extends HTMLElement>(selector: string, parent: HTMLElement = root) =>
    parent.querySelector<E>(selector)!;
  const texts: Texts = JSON.parse(root.dataset.texts!);
  const tabs = [...root.querySelectorAll<HTMLButtonElement>('[data-tab]')];
  const panels = { basic: find('[data-panel="basic"]'), scientific: find('[data-panel="scientific"]') };
  const announcement = find('[data-announcement]');
  const tryOther = find<HTMLButtonElement>('[data-try-other]');
  const demoLabel = find('[data-demo]');

  let active: CalculatorName = 'basic';
  let basic: BasicState = initialBasicState;
  let scientific: ScientificState = initialScientificState;
  let demoRun = 0;

  const isActive = (name: CalculatorName) => name === active;

  function show(name: CalculatorName, expression: string, result: string, error?: string): void {
    const display = find('[data-display]', panels[name]);
    const output = find('[data-result]', panels[name]);
    find('[data-expression]', panels[name]).textContent = expression;
    output.textContent = error ?? result;
    output.toggleAttribute('data-error', error !== undefined);
    output.style.setProperty('--length', String(Math.max(result.length, 1)));
    display.scrollLeft = display.scrollWidth;
  }

  function renderShift(): void {
    const isOn = scientific.shift !== 'off';
    const states = { off: '', once: texts.shiftOnce, locked: texts.shiftLocked };
    const shift = find('[data-key="shift"]', panels.scientific);
    find('[data-shift-state]', shift).textContent = states[scientific.shift];
    shift.setAttribute('aria-label', ['SHIFT', states[scientific.shift]].filter(Boolean).join(', '));
    shift.classList.toggle('tone-shift', isOn);
    shift.classList.toggle('tone-number', !isOn);

    panels.scientific.querySelectorAll<HTMLElement>('[data-shift-key]').forEach((button) => {
      const { dataset } = button;
      dataset.plainKey ??= dataset.key;
      dataset.plainLabel ??= find('[data-label]', button).textContent!;
      dataset.plainName ??= button.getAttribute('aria-label')!;
      dataset.key = isOn ? dataset.shiftKey : dataset.plainKey;
      find('[data-label]', button).textContent = isOn ? dataset.shiftLabel! : dataset.plainLabel;
      button.setAttribute('aria-label', isOn ? dataset.shiftName! : dataset.plainName);
    });
    find('[data-shift-empty]', panels.scientific).classList.toggle('invisible', isOn);
  }

  function renderAngleMode(): void {
    const button = find('[data-key="angleMode"]', panels.scientific);
    const label = find('[data-label]', button);
    const mode = scientific.angleMode.toUpperCase();
    button.setAttribute('aria-label', button.getAttribute('aria-label')!.replace(label.textContent!, mode));
    label.textContent = mode;
  }

  function render(): void {
    if (isActive('basic')) {
      show('basic', basicExpression(basic), basic.text, basic.error ? texts.errors.basic[basic.error] : undefined);
      return;
    }
    const { result, error, memory } = scientific;
    show(
      'scientific',
      scientificExpression(scientific),
      result,
      error ? texts.errors.scientific[error] : undefined,
    );
    renderShift();
    renderAngleMode();
    for (const key of ['memoryRecall', 'memoryClear']) {
      find<HTMLButtonElement>(`[data-key="${key}"]`, panels.scientific).disabled = memory === null;
    }
  }

  function announce(): void {
    const { error } = isActive('basic') ? basic : scientific;
    const text = find('[data-result]', panels[active]).textContent!;
    announcement.textContent = '';
    requestAnimationFrame(() => {
      announcement.textContent = error ? text : texts.result.replace('{value}', text);
    });
  }

  function flash(key: AnyKey): void {
    const button = panels[active].querySelector(`[data-key="${key}"]`);
    button?.classList.add('pressed');
    setTimeout(() => button?.classList.remove('pressed'), pressedTime);
  }

  function apply(key: AnyKey): void {
    const hadError = (isActive('basic') ? basic : scientific).error !== null;
    if (isActive('basic')) basic = pressBasicKey(basic, key as BasicKey);
    else scientific = pressScientificKey(scientific, key as ScientificKey);
    render();
    const hasError = (isActive('basic') ? basic : scientific).error !== null;
    if (key === 'equals' || (hasError && !hadError)) announce();
  }

  function setInvitation(isVisible: boolean): void {
    tryOther.hidden = !isVisible;
    demoLabel.hidden = isVisible;
    tryOther.textContent = texts.tryOther[active];
  }

  function press(key: AnyKey): void {
    demoRun += 1;
    setInvitation(false);
    apply(key);
  }

  function select(name: CalculatorName): void {
    demoRun += 1;
    active = name;
    tabs.forEach((tab) => {
      const isSelected = tab.dataset.tab === name;
      tab.setAttribute('aria-selected', String(isSelected));
      tab.tabIndex = isSelected ? 0 : -1;
    });
    panels.basic.hidden = name !== 'basic';
    panels.scientific.hidden = name !== 'scientific';
    setInvitation(false);
    render();
  }

  async function runDemo(): Promise<void> {
    demoRun += 1;
    const run = demoRun;
    const isAnimated = !prefersReducedMotion();
    setInvitation(false);
    for (const key of demoKeys) {
      if (isAnimated && key !== 'clear') {
        await wait(demoInterval);
        if (run !== demoRun) return;
        flash(key);
      }
      apply(key);
    }
    setInvitation(true);
  }

  function mountShift(button: HTMLElement): void {
    let timer: ReturnType<typeof setTimeout> | undefined;
    let wasHeld = false;

    const start = () => {
      wasHeld = false;
      clearTimeout(timer);
      timer = setTimeout(() => {
        wasHeld = true;
        press('shiftLock');
      }, holdTime);
    };
    const finish = () => {
      clearTimeout(timer);
      if (!wasHeld) press('shift');
      wasHeld = false;
    };
    const isActivation = ({ key }: KeyboardEvent) => key === 'Enter' || key === ' ';

    button.addEventListener('pointerdown', start);
    button.addEventListener('pointerleave', () => clearTimeout(timer));
    button.addEventListener('pointercancel', () => clearTimeout(timer));
    button.addEventListener('contextmenu', (event) => event.preventDefault());
    button.addEventListener('click', finish);
    button.addEventListener('keydown', (event) => {
      if (!isActivation(event)) return;
      event.preventDefault();
      event.stopPropagation();
      if (!event.repeat) start();
    });
    button.addEventListener('keyup', (event) => {
      if (!isActivation(event)) return;
      event.preventDefault();
      finish();
    });
  }

  function moveBetweenTabs(event: KeyboardEvent): boolean {
    if (!(event.target as HTMLElement).matches('[data-tab]')) return false;
    if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return false;
    const next = tabs.find((tab) => tab.dataset.tab !== active)!;
    select(next.dataset.tab as CalculatorName);
    next.focus();
    return true;
  }

  function typeKey(event: KeyboardEvent): boolean {
    const isOnControl = (event.target as HTMLElement).closest('button, summary') !== null;
    if (event.ctrlKey || event.altKey || event.metaKey || (event.key === 'Enter' && isOnControl)) return false;
    const key = isActive('basic') ? resolveKey('basic', event.key) : resolveKey('scientific', event.key);
    if (!key) return false;
    press(key);
    flash(key);
    return true;
  }

  root.addEventListener('keydown', (event) => {
    if (moveBetweenTabs(event) || typeKey(event)) event.preventDefault();
  });

  root.addEventListener('click', (event) => {
    const button = (event.target as HTMLElement).closest<HTMLButtonElement>('[data-key]');
    if (!button) return;
    if (button.dataset.key !== 'shift') press(button.dataset.key as AnyKey);
    if (event.detail > 0) find('[data-display]', panels[active]).focus({ preventScroll: true });
  });

  tabs.forEach((tab) => tab.addEventListener('click', () => select(tab.dataset.tab as CalculatorName)));
  mountShift(find('[data-key="shift"]', panels.scientific));
  find('[data-run]').addEventListener('click', runDemo);
  tryOther.addEventListener('click', () => {
    select(isActive('basic') ? 'scientific' : 'basic');
    find('[data-display]', panels[active]).focus({ preventScroll: true });
    void runDemo();
  });
}
