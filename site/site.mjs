const root = document.documentElement;
const themeButton = document.querySelector('[data-theme-toggle]');
const darkPreference = matchMedia('(prefers-color-scheme: dark)');
const themeKey = 'iseo-introduction-theme';
let preferredTheme;

try {
  const stored = localStorage.getItem(themeKey);
  if (stored === 'light' || stored === 'dark') preferredTheme = stored;
} catch {
  // Theme still works for the active page when storage is unavailable.
}

function renderTheme() {
  const dark = preferredTheme ? preferredTheme === 'dark' : darkPreference.matches;
  root.dataset.theme = dark ? 'dark' : 'light';
  themeButton.setAttribute('aria-pressed', String(dark));
  themeButton.textContent = dark ? '☀' : '☾';
}

themeButton.addEventListener('click', () => {
  preferredTheme = root.dataset.theme === 'dark' ? 'light' : 'dark';
  try {
    localStorage.setItem(themeKey, preferredTheme);
  } catch {
    // Retain the choice for this page.
  }
  renderTheme();
});
darkPreference.addEventListener('change', renderTheme);
renderTheme();

const tablist = document.querySelector('[role="tablist"]');
const tabs = [...tablist.querySelectorAll('[role="tab"]')];
const horizontal = matchMedia('(max-width: 820px)');

function renderTabOrientation() {
  tablist.setAttribute('aria-orientation', horizontal.matches ? 'horizontal' : 'vertical');
}

function selectTab(selected) {
  for (const tab of tabs) {
    const active = tab === selected;
    tab.setAttribute('aria-selected', String(active));
    tab.tabIndex = active ? 0 : -1;
    document.getElementById(tab.getAttribute('aria-controls')).hidden = !active;
  }
}

horizontal.addEventListener('change', renderTabOrientation);
renderTabOrientation();
for (const [index, tab] of tabs.entries()) {
  tab.addEventListener('click', () => selectTab(tab));
  tab.addEventListener('keydown', (event) => {
    const previous = horizontal.matches ? 'ArrowLeft' : 'ArrowUp';
    const next = horizontal.matches ? 'ArrowRight' : 'ArrowDown';
    let destination;
    switch (event.key) {
      case previous: destination = (index + tabs.length - 1) % tabs.length; break;
      case next: destination = (index + 1) % tabs.length; break;
      case 'Home': destination = 0; break;
      case 'End': destination = tabs.length - 1; break;
      default: return;
    }
    event.preventDefault();
    selectTab(tabs[destination]);
    tabs[destination].focus();
  });
}

const motionButton = document.querySelector('[data-motion-card]');
motionButton.addEventListener('click', () => {
  const active = motionButton.getAttribute('aria-pressed') === 'true';
  motionButton.setAttribute('aria-pressed', String(!active));
});
