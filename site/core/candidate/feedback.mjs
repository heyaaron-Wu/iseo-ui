const regions = new WeakSet();
export function createToast(region) {
  if (!region?.closest?.('[data-iseo]') || region.getAttribute?.('role') !== 'status' || regions.has(region)) throw new Error('Expected an Iseo status region');
  regions.add(region);
  let disposed = false;
  return {
    show(message) {
      if (disposed) return false;
      region.textContent = String(message);
      return true;
    },
    clear() {
      if (!disposed) region.textContent = '';
    },
    dispose() {
      if (disposed) return;
      disposed = true;
      region.textContent = '';
      regions.delete(region);
    },
  };
}
