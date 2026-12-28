import assert from 'node:assert/strict';
import test from 'node:test';
import ExcelJS from 'exceljs';
import {
  processDeliveryDataFromRows,
  type RawRow,
} from '../src/utils/processDeliveryData.ts';

function rawRow(partial: {
  ncc: string;
  hd: string;
  net: number;
  xe?: string;
  kh?: string;
  ngay?: string;
  maHang?: string;
}): RawRow {
  const row: RawRow = Array(34).fill('');
  row[16] = partial.maHang ?? 'MH1';
  row[18] = 1;
  row[19] = partial.net;
  row[20] = partial.ncc;
  row[21] = 'KH1';
  row[22] = partial.kh ?? 'KHACH A';
  row[23] = partial.maHang ?? 'MH1';
  row[27] = 1;
  row[28] = partial.xe ?? 'PPH-50H 00001';
  row[31] = partial.ngay ?? '01/12/2026';
  row[32] = partial.hd;
  return row;
}

async function loadOutput(rows: RawRow[]): Promise<ExcelJS.Workbook> {
  const result = await processDeliveryDataFromRows(
    rows,
    rows.map((_, index) => index + 5),
  );
  const workbook = new ExcelJS.Workbook();
  await workbook.xlsx.load(Buffer.from(await result.outputBlob.arrayBuffer()));
  return workbook;
}

function sheetRows(sheet: ExcelJS.Worksheet): ExcelJS.Row[] {
  const rows: ExcelJS.Row[] = [];
  sheet.eachRow((row, rowNumber) => {
    if (rowNumber === 1) return;
    rows.push(row);
  });
  return rows;
}

test('puts VP rows on sheet VP, writes GẠO, and keeps them off CLV', async () => {
  const wb = await loadOutput([
    rawRow({ ncc: '2000000001', hd: 'HD1', net: 1000, maHang: 'CLF1' }),
    rawRow({ ncc: 'VP', hd: 'HD1', net: 500, maHang: 'GAO1' }),
    rawRow({ ncc: 'CLV', hd: 'HD2', net: 200, maHang: 'CLV1', kh: 'KHACH B', xe: 'PPH-50H 00002' }),
  ]);

  const processed = wb.getWorksheet('Processed');
  const clv = wb.getWorksheet('CLV');
  const vp = wb.getWorksheet('VP');
  assert.ok(processed);
  assert.ok(clv);
  assert.ok(vp);

  assert.equal(processed.getRow(1).getCell(24).value, 'GẠO');
  assert.equal(processed.getRow(2).getCell(19).value, 1);
  assert.equal(processed.getRow(2).getCell(24).value, '');
  assert.equal(processed.getRow(3).getCell(1).value, 'VP');
  assert.equal(processed.getRow(3).getCell(24).value, 0.5);
  assert.equal(processed.getRow(3).getCell(22).value, '');
  assert.equal(processed.getRow(2).getCell(25).value, 1.5);

  const clvCodes = sheetRows(clv)
    .map((row) => String(row.getCell(1).value || ''))
    .filter(Boolean);
  assert.deepEqual(clvCodes, ['CLV']);

  const vpCodes = sheetRows(vp)
    .map((row) => String(row.getCell(1).value || ''))
    .filter(Boolean);
  assert.deepEqual(vpCodes, ['VP']);
  assert.equal(vp.getRow(1).getCell(26).value, 'GẠO');
  assert.equal(vp.getRow(1).getCell(27).value, '');
  assert.equal(vp.getRow(1).getCell(28).value, 'Tài xế');
  assert.equal(vp.getRow(2).getCell(21).value, 1);
  assert.equal(vp.getRow(2).getCell(26).value, 0.5);
  assert.equal(vp.getRow(2).getCell(27).value, 1.5);
  assert.equal(vp.getRow(2).getCell(19).value, 0.5);
});

test('always creates sheet VP even when the source has no VP rows', async () => {
  const wb = await loadOutput([
    rawRow({ ncc: '2000000001', hd: 'HD1', net: 1000 }),
  ]);
  const vp = wb.getWorksheet('VP');
  assert.ok(vp);
  assert.equal(vp.getRow(1).getCell(1).value, 'Mã nhà cung cấp');
  assert.equal(vp.getRow(1).getCell(26).value, 'GẠO');
  assert.equal(vp.getRow(1).getCell(28).value, 'Tài xế');
  assert.equal(vp.rowCount, 1);
});
