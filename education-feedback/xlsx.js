"use strict";
// Small self-contained XLSX exporter. Inline XML cells preserve textual values.
const DemoWorkbook = (() => {
  const encoder = new TextEncoder();
  const crcTable = Uint32Array.from({ length: 256 }, (_, value) => {
    for (let bit = 0; bit < 8; bit++)
      value = value & 1 ? 0xedb88320 ^ (value >>> 1) : value >>> 1;
    return value >>> 0;
  });
  function crc32(bytes) {
    let crc = 0xffffffff;
    for (const byte of bytes) crc = crcTable[(crc ^ byte) & 255] ^ (crc >>> 8);
    return (crc ^ 0xffffffff) >>> 0;
  }
  function byteBlock(size) {
    const bytes = new Uint8Array(size);
    const data = new DataView(bytes.buffer);
    return {
      bytes,
      u16: (offset, value) => data.setUint16(offset, value, true),
      u32: (offset, value) => data.setUint32(offset, value, true),
    };
  }
  function zip(files) {
    const blocks = [],
      directory = [];
    let offset = 0,
      directoryBytes = 0;
    for (const [filename, contents] of Object.entries(files)) {
      const name = encoder.encode(filename),
        data = encoder.encode(contents),
        crc = crc32(data);
      const local = byteBlock(30);
      local.u32(0, 0x04034b50);
      local.u16(4, 20);
      local.u16(6, 0x800);
      local.u16(12, 33);
      local.u32(14, crc);
      local.u32(18, data.length);
      local.u32(22, data.length);
      local.u16(26, name.length);
      const central = byteBlock(46);
      central.u32(0, 0x02014b50);
      central.u16(4, 20);
      central.u16(6, 20);
      central.u16(8, 0x800);
      central.u16(14, 33);
      central.u32(16, crc);
      central.u32(20, data.length);
      central.u32(24, data.length);
      central.u16(28, name.length);
      central.u32(42, offset);
      blocks.push(local.bytes, name, data);
      directory.push(central.bytes, name);
      offset += 30 + name.length + data.length;
      directoryBytes += 46 + name.length;
    }
    const end = byteBlock(22);
    end.u32(0, 0x06054b50);
    end.u16(8, Object.keys(files).length);
    end.u16(10, Object.keys(files).length);
    end.u32(12, directoryBytes);
    end.u32(16, offset);
    return new Blob([...blocks, ...directory, end.bytes], {
      type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    });
  }
  function escapeXml(value) {
    return String(value)
      .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&apos;");
  }
  function columnName(number) {
    let name = "";
    for (
      let current = number + 1;
      current > 0;
      current = Math.floor((current - 1) / 26)
    )
      name = String.fromCharCode(65 + ((current - 1) % 26)) + name;
    return name;
  }
  function exportRows(rows) {
    const sheetRows = rows
      .map(
        (row, index) =>
          `<row r="${index + 1}">${row
            .map((value, column) => {
              const ref = columnName(column) + (index + 1),
                style = index === 0 ? ' s="1"' : "";
              return typeof value === "number" && Number.isFinite(value)
                ? `<c r="${ref}"${style}><v>${value}</v></c>`
                : `<c r="${ref}"${style} t="inlineStr"><is><t xml:space="preserve">${escapeXml(value ?? "")}</t></is></c>`;
            })
            .join("")}</row>`,
      )
      .join("");
    const header = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
    return zip({
      "[Content_Types].xml":
        header +
        '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/></Types>',
      "_rels/.rels":
        header +
        '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>',
      "xl/workbook.xml":
        header +
        '<workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="평가 결과" sheetId="1" r:id="rId1"/></sheets></workbook>',
      "xl/_rels/workbook.xml.rels":
        header +
        '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>',
      "xl/styles.xml":
        header +
        '<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><fonts count="2"><font><sz val="11"/><name val="Calibri"/></font><font><b/><color rgb="FFFFFFFF"/><sz val="11"/><name val="Calibri"/></font></fonts><fills count="3"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF5F5AA6"/><bgColor indexed="64"/></patternFill></fill></fills><borders count="1"><border/></borders><cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="2"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf numFmtId="0" fontId="1" fillId="2" borderId="0" xfId="0" applyFont="1" applyFill="1"/></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>',
      "xl/worksheets/sheet1.xml":
        header +
        `<worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetViews><sheetView workbookViewId="0"><pane ySplit="1" topLeftCell="A2" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews><cols><col min="1" max="1" width="18" customWidth="1"/><col min="2" max="6" width="19" customWidth="1"/><col min="7" max="7" width="90" customWidth="1"/></cols><sheetData>${sheetRows}</sheetData></worksheet>`,
    });
  }
  return { exportRows };
})();
