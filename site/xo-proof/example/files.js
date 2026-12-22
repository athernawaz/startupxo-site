/* Reading Word, PDF and Excel files, and writing answers back into the customer's own Excel file. Needs JSZip; pdf.js is loaded only for a PDF. */
(function () {
  const X = XP, fail = m => { throw { user: m }; }, tag = (el, n) => [...el.getElementsByTagNameNS('*', n)], kid = (el, n) => [...el.children].find(x => x.localName === n);
  const xml = s => { const d = new DOMParser().parseFromString(s, 'application/xml'); if (d.getElementsByTagName('parsererror').length) fail('This file is damaged and could not be read.'); return d; };
  const oldOffice = b => { const h = new Uint8Array(b.slice(0, 4)); return h[0] === 0xD0 && h[1] === 0xCF; };
  async function unzip(buf, kind) {
    if (oldOffice(buf)) fail(`This file is password-protected or in an old format. Open it, remove the password and save it as .${kind}.`);
    let z; try { z = await JSZip.loadAsync(buf); } catch (e) { fail(`This file could not be read as .${kind}.`); }
    return z;
  }

  /* ---------- documents ---------- */
  const val = el => [...el.attributes].find(a => a.localName === 'val')?.value, on = el => !['0', 'false', 'off', 'none'].includes(val(el));
  const gone = r => { const pr = kid(r, 'rPr'); return !!pr && ['strike', 'dstrike', 'vanish'].some(n => { const x = kid(pr, n); return x && on(x); }); };   // struck out or hidden text is not what the document says
  const SYM = [{ FC: '☑', FE: '☑', FB: '✗', FD: '☒', '78': '☒', A8: '☐', '6F': '☐', A3: '☐', '71': '☐', '72': '☐' }, { '50': '☑', '52': '☑', '4F': '✗', '51': '☒', '53': '☒', '54': '☒', A3: '☐', '2A': '☐', '30': '☐' }], attr = (el, n) => [...el.attributes].find(a => a.localName === n)?.value || '';   // Wingdings and Wingdings 2
  const tick = el => { const f = attr(el, 'font'); return (/wingdings( 2)?$/i.test(f) && SYM[/2/.test(f) ? 1 : 0][attr(el, 'char').toUpperCase().replace(/^F0/, '')] || '[symbol]') + ' '; };
  const boxed = el => { const pr = kid(el, 'sdtPr'), b = pr && kid(pr, 'checkbox'); if (!b) return ''; const c = kid(b, 'checked'); return c && on(c) ? '☑ ' : '☐ '; };
  async function readDocx(buf) {
    const z = await unzip(buf, 'docx'), f = z.file('word/document.xml'); if (!f) fail('No text was found in this Word file.');
    const out = [];
    for (const p of tag(xml(await f.async('string')), 'p')) {
      if (p.namespaceURI.includes('drawingml')) continue;
      let t = '';
      const walk = el => { for (const c of el.children) { if (c.localName === 't') t += c.textContent; else if (c.localName === 'sym') t += tick(c); else if (c.localName === 'sdt' && boxed(c)) t += boxed(c); else if (c.localName === 'checkBox') { const v = kid(c, 'checked') || kid(c, 'default'); t += v && on(v) ? '☑ ' : '☐ '; } else if (c.localName === 'tab') t += '\t'; else if (c.localName === 'br' || c.localName === 'cr') t += '\n'; else if (!['p', 'del', 'moveFrom', 'Fallback'].includes(c.localName) && !(c.localName === 'r' && gone(c))) walk(c); } };
      walk(p); if (!t.trim()) continue;
      const pr = kid(p, 'pPr'), st = pr && kid(pr, 'pStyle'), style = st ? [...st.attributes].find(a => a.localName === 'val')?.value || '' : '';
      out.push((/heading|overskrift|title|titel/i.test(style) ? '# ' : '') + t.trim());
    }
    return out.join('\n');
  }
  const script = src => new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => no({ user: 'The PDF reader could not be loaded. Check your connection.' }); document.head.append(s); });
  let pdfReady;
  async function readPdf(buf) {
    pdfReady ||= script('vendor/pdf.min.js').then(() => script('vendor/pdf.worker.min.js'));   // the worker code runs in the page: no separate worker is needed
    try { await pdfReady; } catch (e) { pdfReady = null; throw e; }
    let doc; try { doc = await pdfjsLib.getDocument({ data: new Uint8Array(buf), isEvalSupported: false }).promise; } catch (e) { fail(e?.name === 'PasswordException' ? 'This PDF needs a password. Save a copy without one.' : 'This PDF could not be read.'); }
    let out = '', note = ''; const empty = [];
    for (let i = 1; i <= doc.numPages; i++) {
      const c = await (await doc.getPage(i)).getTextContent(), t = c.items.map(x => x.str + (x.hasEOL ? '\n' : '')).join(''); if ((t.match(/\p{L}/gu) || []).length < 20) empty.push(i);
      out += `[Page ${i}]\n${t.trim()}\n`;
    }
    const pages = doc.numPages; doc.destroy();
    if (empty.length === pages) fail('This PDF is a scan, so it holds pictures and no text. Use the original file, or a copy with text you can select.');
    if (empty.length) note = `${empty.length === 1 ? 'Page' : 'Pages'} ${empty.length > 12 ? empty.slice(0, 12).join(', ') + ' and more' : empty.join(', ')} of ${pages} ${empty.length === 1 ? 'holds' : 'hold'} no text that can be read, so Claude will not see ${empty.length === 1 ? 'it' : 'them'}.`;
    return { t: out, note };
  }
  async function readDocument(file) {
    if (file.size > 15e6) fail('This file is over 15 MB.');
    const ext = file.name.split('.').pop().toLowerCase(), buf = await file.arrayBuffer();
    const got = ext === 'docx' ? await readDocx(buf) : ext === 'pdf' ? await readPdf(buf) : ['txt', 'md', 'csv'].includes(ext) ? X.decodeText(buf) : fail(ext === 'doc' ? 'This is an old Word file. Save it as .docx first.' : 'Use a Word (.docx), PDF, .txt or .md file.');
    const { t, note } = typeof got === 'string' ? { t: got, note: '' } : got;
    const text = t.normalize('NFC').replace(/\u0000/g, '').replace(/\r\n?/g, '\n').replace(/[ \t]+\n/g, '\n').replace(/\n{3,}/g, '\n\n').trim();
    if ((text.match(/\p{L}/gu) || []).length < 20) fail('No text was found in this file.');
    if (X.bytes(text) > X.LIMIT.read) fail('This document is too long to be read in one go. Split it, or keep only the parts about security.');
    return { text, note };
  }

  /* ---------- Excel ---------- */
  const { cellAt: at, range, inside, home } = X;
  const joined = el => tag(el, 't').filter(t => t.parentNode.localName !== 'rPh').map(t => t.textContent).join('');
  function cellText(c, strings) {
    const t = c.getAttribute('t'), v = kid(c, 'v');
    return (t === 'inlineStr' ? joined(c) : t === 's' ? strings[+v?.textContent] ?? '' : t === 'b' ? (v?.textContent === '1' ? 'TRUE' : 'FALSE') : t === 'e' ? '' : v?.textContent ?? '').trim();
  }
  async function readXlsx(buf) {
    const z = await unzip(buf, 'xlsx'), get = async p => { const f = z.file(p); return f ? xml(await f.async('string')) : null; };
    const wb = await get('xl/workbook.xml'); if (!wb) fail('This is not an Excel file. Save it as .xlsx first.');
    const rels = {}; for (const r of tag(await get('xl/_rels/workbook.xml.rels'), 'Relationship')) { const t = r.getAttribute('Target'); rels[r.getAttribute('Id')] = t[0] === '/' ? t.slice(1) : 'xl/' + t.replace(/^\.\//, ''); }
    const ss = await get('xl/sharedStrings.xml'), strings = ss ? tag(ss, 'si').map(joined) : [], sheets = [];
    for (const s of tag(wb, 'sheet')) {
      if ((s.getAttribute('state') || 'visible') !== 'visible') { sheets.push({ name: s.getAttribute('name'), hidden: true, path: rels[[...s.attributes].find(a => a.localName === 'id').value] }); continue; }
      sheets.push({ name: s.getAttribute('name'), path: rels[[...s.attributes].find(a => a.localName === 'id').value] });
    }
    const vals = {};
    for (const s of sheets) {
      const d = await get(s.path); s.rows = []; s.merges = []; s.lists = []; vals[s.name] = {}; if (!d) continue;
      let r = 0;
      for (const row of tag(d, 'row').slice(0, 5000)) {
        r = +row.getAttribute('r') || r + 1; const o = { r, cells: {}, formulas: {} }; let n = 0;
        for (const c of row.children) { if (c.localName !== 'c') continue; const p = at(c.getAttribute('r') || ''); n = p ? p.n : n + 1; const k = X.colName(n), t = cellText(c, strings); if (t) { o.cells[k] = t; vals[s.name][k + r] = t; } if (kid(c, 'f')) o.formulas[k] = 1; }
        if (Object.keys(o.cells).length || Object.keys(o.formulas).length) s.rows.push(o);
      }
      s.merges = tag(d, 'mergeCell').map(m => m.getAttribute('ref'));
      s.dv = tag(d, 'dataValidation').filter(v => v.getAttribute('type') === 'list').map(v => ({ to: (v.getAttribute('sqref') || tag(v, 'sqref')[0]?.textContent || '').split(/\s+/).map(range).filter(Boolean), f: tag(v, 'formula1')[0]?.textContent.trim() || '' }));
    }
    const names = Object.fromEntries(tag(wb, 'definedName').map(n => [n.getAttribute('name').toLowerCase(), n.textContent.trim()]));
    for (const s of sheets) for (const v of s.dv || []) {        // the customer's fixed choices, typed in or taken from a range
      let f = v.f, list = [];
      if (f[0] === '"') list = f.slice(1, -1).split(',');
      else { f = names[f.toLowerCase()] || f; const m = f.match(/^(?:'?((?:[^']|'')+?)'?!)?(\$?[A-Z]+\$?\d+(?::\$?[A-Z]+\$?\d+)?)$/), g = m && range(m[2]), src = m && vals[m[1] ? m[1].replace(/''/g, "'") : s.name]; if (g && src && (g.y.r - g.x.r) < 300 && (g.y.n - g.x.n) < 20) for (let r = g.x.r; r <= g.y.r; r++) for (let n = g.x.n; n <= g.y.n; n++) list.push(src[X.colName(n) + r] || ''); }
      s.lists.push({ to: v.to, list: [...new Set(list.map(x => x.trim()).filter(Boolean))] });
    }
    const out = sheets.filter(s => !s.hidden && s.rows.length).map(s => ({ name: s.name, path: s.path, rows: s.rows, merges: s.merges, lists: s.lists }));
    if (!out.length) fail('This Excel file has no visible text.');
    return out;
  }
  const optionsAt = (sheet, col, r) => (sheet.lists || []).find(l => l.list.length > 1 && l.to.some(g => inside(g, X.colNo(col), r)))?.list || [];
  const lostList = (sheet, col, r) => (sheet.lists || []).some(l => l.list.length < 2 && l.to.some(g => inside(g, X.colNo(col), r)));   // the cell has fixed choices that could not be read

  /* Write text into cells of the original file. Every other part of the file is passed on untouched, and a cell that already holds something is never written over. */
  async function fill(buf, edits) {
    const z = await JSZip.loadAsync(buf), by = {}, ssf = z.file('xl/sharedStrings.xml'), strings = ssf ? tag(xml(await ssf.async('string')), 'si').map(joined) : [], used = new Set(); for (const e of edits) (by[e.path] ||= []).push(e);
    for (const path in by) {
      const src = await z.file(path).async('string'), d = xml(src), root = d.documentElement, ns = root.namespaceURI, pre = root.prefix ? root.prefix + ':' : '', make = n => d.createElementNS(ns, pre + n);
      const data = kid(root, 'sheetData'), rows = new Map([...data.children].map((r, i) => [+r.getAttribute('r') || i + 1, r]));
      for (const e of by[path]) {
        const p = at(e.ref); let row = rows.get(p.r);
        if (!row) { row = make('row'); row.setAttribute('r', p.r); const next = [...rows.keys()].filter(r => r > p.r).sort((a, b) => a - b)[0]; data.insertBefore(row, next ? rows.get(next) : null); rows.set(p.r, row); }
        row.removeAttribute('spans');
        let c = [...row.children].find(x => x.getAttribute('r') === e.ref);
        if (!c) { c = make('c'); c.setAttribute('r', e.ref); row.insertBefore(c, [...row.children].find(x => (at(x.getAttribute('r') || '')?.n || 0) > p.n) || null); }
        if (used.has(path + e.ref) || kid(c, 'f') || (!e.over && !X.isBlank(cellText(c, strings)))) fail(`Cell ${e.ref} in the customer's file already holds something, so nothing was written. Start the questionnaire again and choose other columns.`);
        used.add(path + e.ref); while (c.firstChild) c.firstChild.remove();
        for (const a of ['cm', 'vm', 'ph']) c.removeAttribute(a);
        if (e.num) { c.removeAttribute('t'); const v = make('v'); v.textContent = e.text; c.append(v); continue; }
        c.setAttribute('t', 'inlineStr'); const is = make('is'), t = make('t'); t.setAttribute('xml:space', 'preserve'); t.textContent = e.text.replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]/g, ''); is.append(t); c.append(is);
      }
      z.file(path, (src.match(/^\uFEFF?<\?xml[^>]*\?>/)?.[0] || '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>') + '\n' + new XMLSerializer().serializeToString(d).replace(/^<\?xml[^>]*\?>\s*/, ''));
    }
    const wf = z.file('xl/workbook.xml'), ws = await wf.async('string');   // scores and totals in the customer's file must be worked out again when it is opened
    if (!/fullCalcOnLoad="1"/.test(ws)) {
      const d = xml(ws), r = d.documentElement; let c = kid(r, 'calcPr');
      if (!c) { c = d.createElementNS(r.namespaceURI, (r.prefix ? r.prefix + ':' : '') + 'calcPr'); (kid(r, 'definedNames') || kid(r, 'externalReferences') || kid(r, 'functionGroups') || kid(r, 'sheets')).after(c); }
      c.setAttribute('fullCalcOnLoad', '1'); z.file('xl/workbook.xml', '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n' + new XMLSerializer().serializeToString(d).replace(/^<\?xml[^>]*\?>\s*/, ''));
    }
    return z.generateAsync({ type: 'uint8array', compression: 'DEFLATE' });
  }
  /* A plain new Excel file, for questions that did not come from one. choices: { ref: "Yes,No" } */
  async function make(rows, widths, choices = {}) {
    const z = new JSZip(), head = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>', M = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main', R = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships', P = 'http://schemas.openxmlformats.org/package/2006/relationships', T = 'application/vnd.openxmlformats-officedocument.spreadsheetml.';
    z.file('[Content_Types].xml', `${head}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="${T}sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="${T}worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="${T}styles+xml"/></Types>`);
    z.file('_rels/.rels', `${head}<Relationships xmlns="${P}"><Relationship Id="rId1" Type="${R}/officeDocument" Target="xl/workbook.xml"/></Relationships>`);
    z.file('xl/workbook.xml', `${head}<workbook xmlns="${M}" xmlns:r="${R}"><sheets><sheet name="Questionnaire" sheetId="1" r:id="rId1"/></sheets></workbook>`);
    z.file('xl/_rels/workbook.xml.rels', `${head}<Relationships xmlns="${P}"><Relationship Id="rId1" Type="${R}/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="${R}/styles" Target="styles.xml"/></Relationships>`);
    z.file('xl/styles.xml', `${head}<styleSheet xmlns="${M}"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="2"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill></fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf/></cellStyleXfs><cellXfs count="2"><xf fontId="0" applyAlignment="1"><alignment vertical="top" wrapText="1"/></xf><xf fontId="1" applyFont="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`);
    const dv = Object.entries(choices);
    z.file('xl/worksheets/sheet1.xml', `${head}<worksheet xmlns="${M}"><cols>${widths.map((w, i) => `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"/>`).join('')}</cols><sheetData>${rows.map((r, i) => `<row r="${i + 1}">${r.cells.map((t, k) => `<c r="${X.colName(k + 1)}${i + 1}" s="${r.bold ? 1 : 0}" t="inlineStr"><is><t xml:space="preserve">${X.esc(t)}</t></is></c>`).join('')}</row>`).join('')}</sheetData>${dv.length ? `<dataValidations count="${dv.length}">${dv.map(([ref, l]) => `<dataValidation type="list" allowBlank="1" sqref="${ref}"><formula1>"${X.esc(l)}"</formula1></dataValidation>`).join('')}</dataValidations>` : ''}</worksheet>`);
    return z.generateAsync({ type: 'uint8array', compression: 'DEFLATE' });
  }
  const toB64 = u8 => { let s = ''; for (let i = 0; i < u8.length; i += 32768) s += String.fromCharCode.apply(null, u8.subarray(i, i + 32768)); return btoa(s); };
  const fromB64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
  window.XP_FILES = { readDocument, readXlsx, optionsAt, lostList, home, fill, make, toB64, fromB64 };
})();
