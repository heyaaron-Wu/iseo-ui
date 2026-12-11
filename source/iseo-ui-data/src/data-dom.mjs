export function element(doc, tag, text, attributes = {}) {
  const node = doc.createElement(tag);
  for (const [name, value] of Object.entries(attributes)) node.setAttribute(name, String(value));
  if (text !== undefined) node.textContent = text;
  return node;
}

export function nativeTable(doc, caption, headings) {
  const table = element(doc, 'table', undefined, { class: 'iseo-data-table' });
  const header = table.createTHead().insertRow();
  table.createCaption().textContent = caption;
  for (const text of headings) header.append(element(doc, 'th', text, { scope: 'col' }));
  return table;
}

export function appendValues(doc, body, records, rowHeading = false) {
  const content = doc.createDocumentFragment();
  for (const values of records) {
    const row = element(doc, 'tr');
    values.forEach((text, index) => {
      row.append(rowHeading && index === 0 ? element(doc, 'th', text, { scope: 'row' }) : element(doc, 'td', text));
    });
    content.append(row);
  }
  body.replaceChildren(content);
}

export function chinese(locale = 'en-US') {
  return new Intl.NumberFormat(locale).resolvedOptions().locale.toLowerCase().split('-')[0] === 'zh';
}
