// Footer clock (SPEC.md 6.2.11): the visitor's local time, with a blinking colon (CSS).
import { el } from '../dom';

const pad = (n: number) => String(n).padStart(2, '0');

export function createClock(label: string): HTMLElement {
  const hours = el('span', '');
  const minutes = el('span', '');
  const colon = el('span', 'clock__colon', [':']);
  const time = el('time', 'clock__time', [hours, colon, minutes]);
  const node = el('p', 'clock label', [`${label} `, time]);

  const update = () => {
    const now = new Date();
    hours.textContent = pad(now.getHours());
    minutes.textContent = pad(now.getMinutes());
    time.setAttribute('datetime', `${pad(now.getHours())}:${pad(now.getMinutes())}`);
  };
  update();
  // Align to the next whole second, then tick every second.
  window.setTimeout(() => {
    update();
    window.setInterval(update, 1000);
  }, 1000 - new Date().getMilliseconds());

  return node;
}
