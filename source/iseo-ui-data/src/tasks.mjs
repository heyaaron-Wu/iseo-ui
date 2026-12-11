
import { chinese, element } from './data-dom.mjs';

const allowed = {
  queued: new Set(['running', 'cancelled']),
  running: new Set(['succeeded', 'failed', 'cancelled']),
  succeeded: new Set(),
  failed: new Set(),
  cancelled: new Set(),
};

export function createTaskState(tasks) {
  if (!Array.isArray(tasks) || !tasks.length || tasks.length > 100) throw new RangeError('Invalid tasks');
  const model = new Map();
  for (const task of tasks) {
    if (typeof task?.id !== 'string' || !task.id.trim() || typeof task.label !== 'string' || !task.label.trim()) {
      throw new TypeError('Invalid text');
    }
    if (model.has(task.id)) throw new TypeError('Duplicate task');
    model.set(task.id, { id: task.id, label: task.label, status: 'queued', progress: 0, message: '' });
  }
  const subscribers = new Set();
  let disposed = false;
  const snapshot = () => Object.freeze(Array.from(model.values(), item => Object.freeze({ ...item })));
  function current(id) {
    if (disposed) throw new Error('Task state disposed');
    const value = model.get(id);
    if (!value) throw new RangeError('Unknown task');
    return value;
  }
  function notify() {
    const view = snapshot();
    for (const fn of subscribers) fn(view);
  }
  return {
    snapshot,
    transition(id, status, message = '') {
      const task = current(id);
      if (!allowed[task.status].has(status)) throw new RangeError('Invalid transition');
      if (typeof message !== 'string' || message.length > 500) throw new TypeError('Invalid message');
      task.status = status;
      task.message = message;
      if (status === 'succeeded') task.progress = 100;
      notify();
    },
    setProgress(id, progress) {
      const task = current(id);
      if (task.status !== 'running' || !Number.isInteger(progress) || progress < task.progress || progress > 100) {
        throw new RangeError('Progress unavailable');
      }
      task.progress = progress;
      notify();
    },
    subscribe(fn) {
      if (disposed) throw new Error('Task state disposed');
      if (typeof fn !== 'function') throw new TypeError('Invalid subscriber');
      subscribers.add(fn);
      return () => { subscribers.delete(fn); };
    },
    dispose() { disposed = true; subscribers.clear(); },
  };
}

const ownedOutputs = new WeakSet();
const statusNames = {
  en: ['queued', 'running', 'succeeded', 'failed', 'cancelled'],
  zh: ['等待中', '进行中', '已完成', '失败', '已取消'],
};
export function mountTaskList(output, state, { locale } = {}) {
  const doc = output?.ownerDocument;
  if (!doc || !state?.subscribe || ownedOutputs.has(output)) throw new TypeError('Invalid task mount');
  const zh = chinese(locale);
  const statuses = Object.keys(allowed);
  const labels = statusNames[zh ? 'zh' : 'en'];
  const host = element(doc, 'div', undefined, { class: 'iseo-task-list' });
  const list = element(doc, 'ul');
  const summary = element(doc, 'p', undefined, { role: 'status' });
  host.append(list, summary);
  function draw(tasks) {
    const totals = statuses.map(() => 0);
    const rows = [];
    for (const task of tasks) {
      const index = statuses.indexOf(task.status);
      totals[index] += 1;
      const li = element(doc, 'li');
      const progressLabel = zh ? task.label + '进度' : task.label + ' progress';
      li.append(element(doc, 'strong', task.label), element(doc, 'span', labels[index]),
        element(doc, 'progress', undefined, { max: 100, value: task.progress, 'aria-label': progressLabel }),
        element(doc, 'span', task.progress + '%'));
      if (task.message) li.append(element(doc, 'p', task.message));
      rows.push(li);
    }
    list.replaceChildren(...rows);
    summary.textContent = totals.map((count, index) => count + ' ' + labels[index]).join(' · ');
  }
  draw(state.snapshot());
  output.replaceChildren(host);
  ownedOutputs.add(output);
  const stop = state.subscribe(draw);
  return {
    dispose() {
      if (!ownedOutputs.has(output)) return;
      stop();
      host.remove();
      ownedOutputs.delete(output);
    },
  };
}
