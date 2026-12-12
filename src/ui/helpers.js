export function esc(value) {
  return String(value ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function money(n) {
  const value = Number(n) || 0;
  const abs = Math.abs(value);
  const shown = abs % 1 === 0 ? abs.toFixed(0) : abs.toFixed(2);
  return `${value < 0 ? '-' : ''}$${shown}`;
}

export function pct(n) {
  return `${Math.round((Number(n) || 0) * 100)}%`;
}

export function icon(app, group, id, cls = '') {
  const src = app?.icons?.[group]?.[id] || app?.icons?.logo || '';
  if (!src) return '';
  return `<img src="${src}" class="${cls}" alt="" draggable="false" />`;
}

export function el(html) {
  const template = document.createElement('template');
  template.innerHTML = html.trim();
  return template.content.firstElementChild;
}

export function countMap(list) {
  const map = {};
  for (const item of list || []) map[item] = (map[item] || 0) + 1;
  return map;
}

export function qualityClass(quality) {
  if (quality >= 82) return '';
  if (quality >= 60) return 'good';
  return 'meh';
}
