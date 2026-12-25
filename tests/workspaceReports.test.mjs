import test from 'node:test';
import assert from 'node:assert/strict';
import { istDay, monthRange } from '../src/lib/workspace/calendar.mjs';
import { makeSpreadsheet } from '../src/lib/workspace/spreadsheet.mjs';

test('calendar uses IST boundaries and handles leap months', () => {
  const range = monthRange('2028-02');
  assert.equal(range.days.length, 29);
  assert.equal(range.previous, '2028-01');
  assert.equal(range.next, '2028-03');
  assert.equal(istDay(range.from), '2028-02-01');
  assert.equal(monthRange('invalid', new Date('2026-12-25T00:00:00Z')).month, '2026-12');
});
test('spreadsheet contains an Excel workbook with escaped text and numeric cells', () => {
  const bytes = makeSpreadsheet(['Name', 'Value'], [['A & B', 42]]);
  const view = new DataView(bytes.buffer);
  const decoder = new TextDecoder();
  const files = {};
  let offset = 0;
  while (view.getUint32(offset, true) === 0x04034b50) {
    const size = view.getUint32(offset + 18, true), nameSize = view.getUint16(offset + 26, true);
    const name = decoder.decode(bytes.slice(offset + 30, offset + 30 + nameSize));
    files[name] = decoder.decode(bytes.slice(offset + 30 + nameSize, offset + 30 + nameSize + size));
    offset += 30 + nameSize + size;
  }
  assert.ok(files['xl/workbook.xml']);
  assert.match(files['xl/worksheets/sheet1.xml'], /A &amp; B/);
  assert.match(files['xl/worksheets/sheet1.xml'], /<v>42<\/v>/);
  assert.equal(view.getUint32(offset, true), 0x02014b50);
});
