// Kleiner Markdown-Renderer für die Übersichtsseiten (content/<id>/overview.md).
// Unterstützt: ## und ### Überschriften, Absätze, Listen mit "- ", > Merksatz, **fett** und *kursiv*.
// Der Text wird zuerst escaped, eigenes HTML aus den Inhalten ist also nicht möglich.

const esc = (s: string) =>
  s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');

function inline(s: string): string {
  return esc(s)
    .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
    .replace(/(^|[^*])\*(?!\s)(.+?)\*(?!\*)/g, '$1<em>$2</em>');
}

/** Zerlegt Markdown in HTML-Stücke; mit Überschrift (##) beginnt ein neuer Abschnitt. */
// eslint-disable-next-line sonarjs/cognitive-complexity -- Bestand (K6): Aufteilen wäre ein Umbau
export function renderMarkdown(md: string): { title: string; html: string }[] {
  const out: { title: string; html: string }[] = [{ title: '', html: '' }];
  let list: string[] = [];
  let para: string[] = [];
  const cur = () => out[out.length - 1];
  const flush = () => {
    if (para.length) cur().html += `<p>${inline(para.join(' '))}</p>`;
    if (list.length) {
      const items = list.map((li) => `<li>${inline(li)}</li>`).join('');
      cur().html += `<ul>${items}</ul>`;
    }
    para = [];
    list = [];
  };
  for (const raw of md.split('\n')) {
    const line = raw.trim();
    if (!line) {
      flush();
    } else if (line.startsWith('## ')) {
      flush();
      out.push({ title: line.slice(3).trim(), html: '' });
    } else if (line.startsWith('### ')) {
      flush();
      cur().html += `<h3>${inline(line.slice(4))}</h3>`;
    } else if (line.startsWith('> ')) {
      flush();
      cur().html += `<p class="key">${inline(line.slice(2))}</p>`;
    } else if (/^[-*] /.test(line)) {
      if (para.length) flush();
      list.push(line.slice(2));
    } else if (list.length && /^\s{2,}/.test(raw)) {
      list[list.length - 1] += ' ' + line; // Fortsetzung eines Listenpunkts
    } else {
      if (list.length) flush();
      para.push(line);
    }
  }
  flush();
  return out.filter((s, i) => i > 0 || s.html);
}

export const slug = (s: string) =>
  s
    .toLowerCase()
    .replace(/ä/g, 'ae')
    .replace(/ö/g, 'oe')
    .replace(/ü/g, 'ue')
    .replace(/ß/g, 'ss')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
