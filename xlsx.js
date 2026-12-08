/* สร้างไฟล์ Excel (.xlsx) หลายแผ่นงานในเบราว์เซอร์ — ไม่พึ่งไลบรารีภายนอก ใช้ได้แม้ออฟไลน์
 * Xlsx.build([{ name, widths: [..], title: ['บรรทัดหัวเรื่อง', ..], head: [..], rows: [[..]] }]) → Blob
 * ตัวเลข (number) = ช่องตัวเลข, อย่างอื่น = ข้อความ (รหัสที่ขึ้นต้นด้วย 0 ไม่หาย และข้อความไม่ถูกตีความเป็นสูตร) */
(function () {
  'use strict';
  const enc = new TextEncoder();
  const xml = (s) => String(s == null ? '' : s)
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, '')
    .replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const HEADER = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
  const NS = 'http://schemas.openxmlformats.org/spreadsheetml/2006/main';
  const REL = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';

  const colName = (i) => { let s = ''; for (let n = i + 1; n; n = Math.floor((n - 1) / 26)) s = String.fromCharCode(65 + ((n - 1) % 26)) + s; return s; };
  /** ชื่อแผ่นงาน: ห้ามมี []:*?/\ ยาวไม่เกิน 31 ตัว */
  const sheetName = (s) => String(s).replace(/[[\]:*?/\\]/g, ' ').slice(0, 31);

  function cell(v, ref, style) {
    const st = style ? ` s="${style}"` : '';
    if (typeof v === 'number' && isFinite(v)) return `<c r="${ref}"${st}><v>${v}</v></c>`;
    return `<c r="${ref}" t="inlineStr"${st}><is><t xml:space="preserve">${xml(v)}</t></is></c>`;
  }

  function sheetXml(s) {
    const rows = [];
    let n = 0;
    const push = (values, style) => {
      n += 1;
      rows.push(`<row r="${n}">${values.map((v, i) => cell(v, colName(i) + n, style)).join('')}</row>`);
    };
    (s.title || []).forEach((t, i) => push([t], i === 0 ? 2 : 0));
    if (n) push([''], 0);
    push(s.head, 1);
    const headRow = n;
    s.rows.forEach((r) => push(r, 3));
    const cols = (s.widths || []).map((w, i) => `<col min="${i + 1}" max="${i + 1}" width="${w}" customWidth="1"/>`).join('');
    const filter = s.rows.length ? `<autoFilter ref="A${headRow}:${colName(s.head.length - 1)}${n}"/>` : '';
    return `${HEADER}<worksheet xmlns="${NS}"><sheetViews><sheetView workbookViewId="0">` +
      `<pane ySplit="${headRow}" topLeftCell="A${headRow + 1}" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>` +
      `<sheetFormatPr defaultRowHeight="18"/>${cols ? `<cols>${cols}</cols>` : ''}<sheetData>${rows.join('')}</sheetData>${filter}` +
      '<pageMargins left="0.5" right="0.5" top="0.6" bottom="0.6" header="0.3" footer="0.3"/>' +
      '<pageSetup paperSize="9" orientation="portrait" fitToHeight="0"/></worksheet>';
  }

  // รูปแบบช่อง: 0 ปกติ · 1 หัวตาราง · 2 หัวเรื่อง · 3 ข้อมูลมีเส้นขอบ
  const STYLES = `${HEADER}<styleSheet xmlns="${NS}">` +
    '<fonts count="3"><font><sz val="11"/><name val="Tahoma"/></font>' +
    '<font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Tahoma"/></font>' +
    '<font><b/><sz val="14"/><color rgb="FF07513F"/><name val="Tahoma"/></font></fonts>' +
    '<fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill>' +
    '<fill><patternFill patternType="solid"><fgColor rgb="FF0B6B55"/><bgColor indexed="64"/></patternFill></fill></fills>' +
    '<borders count="2"><border><left/><right/><top/><bottom/><diagonal/></border>' +
    '<border><left style="thin"><color rgb="FFD5E3DD"/></left><right style="thin"><color rgb="FFD5E3DD"/></right>' +
    '<top style="thin"><color rgb="FFD5E3DD"/></top><bottom style="thin"><color rgb="FFD5E3DD"/></bottom><diagonal/></border></borders>' +
    '<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs>' +
    '<cellXfs count="4"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/>' +
    '<xf numFmtId="0" fontId="1" fillId="2" borderId="1" xfId="0" applyFont="1" applyFill="1" applyBorder="1"/>' +
    '<xf numFmtId="0" fontId="2" fillId="0" borderId="0" xfId="0" applyFont="1"/>' +
    '<xf numFmtId="0" fontId="0" fillId="0" borderId="1" xfId="0" applyBorder="1" applyAlignment="1"><alignment vertical="top"/></xf></cellXfs>' +
    '<cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>';

  const CRC = (() => {
    const t = new Uint32Array(256);
    for (let i = 0; i < 256; i++) { let c = i; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[i] = c >>> 0; }
    return t;
  })();
  const crc32 = (b) => { let c = 0xFFFFFFFF; for (let i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 0xFF] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };

  /** รวมไฟล์เป็น ZIP แบบไม่บีบอัด (xlsx = ZIP) */
  function zip(files) {
    const parts = [], central = [];
    let offset = 0;
    const header = (size, fields) => {
      const b = new Uint8Array(size), v = new DataView(b.buffer);
      fields.forEach(([at, len, val]) => (len === 2 ? v.setUint16(at, val, true) : v.setUint32(at, val, true)));
      return b;
    };
    files.forEach(([name, text]) => {
      const nm = enc.encode(name), data = enc.encode(text), crc = crc32(data);
      const local = header(30, [[0, 4, 0x04034b50], [4, 2, 20], [6, 2, 0x0800], [12, 2, 0x21], [14, 4, crc], [18, 4, data.length], [22, 4, data.length], [26, 2, nm.length]]);
      central.push(header(46, [[0, 4, 0x02014b50], [4, 2, 20], [6, 2, 20], [8, 2, 0x0800], [14, 2, 0x21], [16, 4, crc], [20, 4, data.length], [24, 4, data.length], [28, 2, nm.length], [42, 4, offset]]), nm);
      parts.push(local, nm, data);
      offset += local.length + nm.length + data.length;
    });
    const size = central.reduce((s, b) => s + b.length, 0);
    const end = header(22, [[0, 4, 0x06054b50], [8, 2, files.length], [10, 2, files.length], [12, 4, size], [16, 4, offset]]);
    return new Blob(parts.concat(central, [end]), { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
  }

  function build(sheets) {
    const ct = 'application/vnd.openxmlformats-officedocument.spreadsheetml.';
    const files = [
      ['[Content_Types].xml', `${HEADER}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">` +
        '<Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>' +
        `<Override PartName="/xl/workbook.xml" ContentType="${ct}sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="${ct}styles+xml"/>` +
        sheets.map((s, i) => `<Override PartName="/xl/worksheets/sheet${i + 1}.xml" ContentType="${ct}worksheet+xml"/>`).join('') + '</Types>'],
      ['_rels/.rels', `${HEADER}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${REL}/officeDocument" Target="xl/workbook.xml"/></Relationships>`],
      ['xl/workbook.xml', `${HEADER}<workbook xmlns="${NS}" xmlns:r="${REL}"><sheets>` +
        sheets.map((s, i) => `<sheet name="${xml(sheetName(s.name))}" sheetId="${i + 1}" r:id="rId${i + 1}"/>`).join('') + '</sheets></workbook>'],
      ['xl/_rels/workbook.xml.rels', `${HEADER}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">` +
        sheets.map((s, i) => `<Relationship Id="rId${i + 1}" Type="${REL}/worksheet" Target="worksheets/sheet${i + 1}.xml"/>`).join('') +
        `<Relationship Id="rId${sheets.length + 1}" Type="${REL}/styles" Target="styles.xml"/></Relationships>`],
      ['xl/styles.xml', STYLES]
    ].concat(sheets.map((s, i) => [`xl/worksheets/sheet${i + 1}.xml`, sheetXml(s)]));
    return zip(files);
  }

  window.Xlsx = { build };
})();
