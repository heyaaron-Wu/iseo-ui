const maxBytes = 1_000_000_000;
const maxRequests = 1_000_000;
const bitsInMegabit = 1_000_000;
const inputNames = ['bytes', 'requests', 'rateMbps'];

function boundedInteger(value, maximum) {
  return Number.isSafeInteger(value) && value >= 0 && value <= maximum;
}

export function estimatePayload({ bytes, requests, rateMbps } = {}) {
  if (!boundedInteger(bytes, maxBytes) || !boundedInteger(requests, maxRequests) ||
      !Number.isFinite(rateMbps) || rateMbps <= 0 || rateMbps > bitsInMegabit) {
    throw new RangeError('Invalid payload estimate');
  }
  const totalBytes = bytes * requests;
  const seconds = totalBytes * 8 / (rateMbps * bitsInMegabit);
  if (!Number.isFinite(seconds)) throw new RangeError('Estimate overflow');
  return Object.freeze({ totalBytes, seconds });
}

export function mountPayloadEstimator(form, output, { locale } = {}) {
  if (form?.tagName !== 'FORM' || output?.nodeType !== 1) throw new TypeError('Invalid estimator mount');
  const fields = inputNames.map(name => form.elements.namedItem(name));
  if (fields.some(field => field?.tagName !== 'INPUT' || field.type !== 'number')) {
    throw new TypeError('Required numeric input is missing');
  }
  const bytesFormat = new Intl.NumberFormat(locale);
  const secondsFormat = new Intl.NumberFormat(locale, { maximumFractionDigits: 3 });
  let disposed = false;

  function refresh() {
    let result = null;
    try {
      const [bytes, requests, rateMbps] = fields.map(field => field.valueAsNumber);
      result = estimatePayload({ bytes, requests, rateMbps });
    } catch (error) {
      if (!(error instanceof RangeError)) throw error;
    }
    if (disposed) return result;
    if (!result) {
      output.setAttribute('data-invalid', 'true');
      output.textContent = 'Enter valid values within the stated limits.';
      return null;
    }
    output.removeAttribute('data-invalid');
    const amount = output.ownerDocument.createElement('strong');
    amount.textContent = `${bytesFormat.format(result.totalBytes)} B`;
    const duration = output.ownerDocument.createElement('span');
    const time = result.seconds > 0 && result.seconds < 0.001 ? '< 0.001' : secondsFormat.format(result.seconds);
    duration.textContent = ` · ${time} s ideal transfer`;
    output.replaceChildren(amount, duration);
    return result;
  }

  refresh();
  form.addEventListener('input', refresh);
  return {
    refresh,
    dispose() {
      if (disposed) return;
      disposed = true;
      form.removeEventListener('input', refresh);
    },
  };
}
