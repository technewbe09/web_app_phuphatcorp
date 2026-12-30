import ExcelJS from 'exceljs';
import { applyBangKeSheetChrome } from '../services/bangKeTho/sheetChrome';

function fillOf(cell: ExcelJS.Cell): string | undefined {
  const fill = cell.fill;
  if (!fill || fill.type !== 'pattern') return undefined;
  return fill.fgColor && 'argb' in fill.fgColor ? fill.fgColor.argb : undefined;
}

function fontColor(cell: ExcelJS.Cell): string | undefined {
  const color = cell.font?.color;
  return color && 'argb' in color ? color.argb : undefined;
}

describe('applyBangKeSheetChrome', () => {
  it('paints headers by role, keeps partial-match fill, and stops the total pink before SITE', () => {
    const wb = new ExcelJS.Workbook();
    const ws = wb.addWorksheet('MCC-clv');
    ws.getCell('A1').value = 'Đơn vị bán hàng: PHÚ PHÁT';
    ws.getRow(2).values = [
      'Mã nhà cung cấp',
      'HÓA ĐƠN',
      'Hóa đơn',
      'Số tàu',
      'ĐẠI LÝ',
      'ĐIỂM GIAO HÀNG THỰC TẾ',
      'ĐIỂM GIAO HÀNG TÍNH PHÍ',
      'Thành tiền check (Đồng)',
      'Thành tiền hóa đơn (Đồng)',
      'PHÍ CHUYỂN TẢI (Đồng)',
      'ROUND (MT)',
      'Tổng trọng lượng chuyến',
      '5 nhà',
      'CLF',
      'SITE',
      'KHU VỰC',
      'Số dòng trên HĐ',
      'STT',
      'Ghi Chú',
    ];
    const data = ws.getRow(3);
    data.getCell(1).value = '2000000007';
    data.getCell(5).value = 'Bách Hoành';
    data.getCell(5).fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFFFEB9C' } };
    data.getCell(8).value = 1000;
    data.getCell(8).numFmt = '#,##0';
    const total = ws.getRow(4);
    total.getCell(3).value = 'Tổng cộng';
    total.getCell(8).value = { formula: 'SUM(H3)' };
    total.getCell(8).numFmt = '#,##0';

    applyBangKeSheetChrome(ws);

    expect(fillOf(ws.getCell('A1'))).toBeUndefined();
    expect(ws.getRow(2).height).toBe(32);
    expect(fillOf(ws.getRow(2).getCell(1))).toBe('FFFFFF00');
    expect(ws.getRow(2).getCell(1).font?.size).toBe(11);
    expect(ws.getRow(2).getCell(1).border?.left?.style).toBeUndefined();
    expect(fillOf(ws.getRow(2).getCell(2))).toBe('FFFFFF00');
    expect(fontColor(ws.getRow(2).getCell(2))).toBe('FF000000');
    expect(fillOf(ws.getRow(2).getCell(3))).toBe('FFFFFF00');
    expect(fontColor(ws.getRow(2).getCell(3))).toBe('FFFF0000');
    expect(ws.getRow(2).getCell(3).font?.size).toBe(9);
    expect(fillOf(ws.getRow(2).getCell(4))).toBe('FFE6E0EC');
    expect(fillOf(ws.getRow(2).getCell(6))).toBe('FFE6B9B8');
    expect(fillOf(ws.getRow(2).getCell(7))).toBe('FF92D050');
    expect(fontColor(ws.getRow(2).getCell(7))).toBe('FF000000');
    expect(fillOf(ws.getRow(2).getCell(10))).toBe('FFE6E0EC');
    expect(fillOf(ws.getRow(2).getCell(11))).toBe('FFFCD5B5');
    expect(fontColor(ws.getRow(2).getCell(11))).toBe('FFFF0000');
    expect(fillOf(ws.getRow(2).getCell(12))).toBe('FFFAC090');
    expect(fillOf(ws.getRow(2).getCell(13))).toBe('FF92D050');
    expect(fontColor(ws.getRow(2).getCell(13))).toBe('FFFF0000');
    expect(fillOf(ws.getRow(2).getCell(14))).toBe('FF00B050');
    expect(fontColor(ws.getRow(2).getCell(14))).toBe('FFFFFFFF');
    expect(ws.getRow(2).getCell(14).border?.left?.style).toBeUndefined();
    expect(fillOf(ws.getRow(2).getCell(17))).toBe('FFF2DCDB');
    expect(ws.getRow(2).getCell(17).font?.size).toBe(11);
    expect(fillOf(ws.getRow(2).getCell(18))).toBeUndefined();
    expect(fillOf(ws.getRow(2).getCell(19))).toBeUndefined();

    expect(fillOf(data.getCell(5))).toBe('FFFFEB9C');
    expect(data.getCell(5).border?.left?.color?.argb).toBe('FFA9A9A9');
    expect(data.getCell(5).border?.top?.style).toBeUndefined();
    expect(data.getCell(6).border?.right?.color?.argb).toBe('FFA9A9A9');
    expect(data.getCell(7).border?.left?.color?.argb).toBe('FFA9A9A9');
    expect(data.getCell(8).border?.left?.color?.argb).toBe('FFA9A9A9');
    expect(data.getCell(9).border?.right?.color?.argb).toBe('FFA9A9A9');
    expect(data.getCell(10).border?.left?.style).toBeUndefined();
    expect(data.getCell(8).numFmt).toBe('#,##0');
    expect(data.getCell(1).font?.name).toBeUndefined();

    expect(fillOf(total.getCell(1))).toBe('FFF2DCDB');
    expect(fillOf(total.getCell(14))).toBe('FFF2DCDB');
    expect(fillOf(total.getCell(15))).toBeUndefined();
    expect(total.getCell(15).border?.top?.style).toBe('thin');
    expect(total.getCell(19).border?.left?.style).toBe('thin');
    expect(total.getCell(8).numFmt).toBe('#,##0');
    expect(total.getCell(3).font?.bold).toBe(true);
    expect(total.getCell(3).font?.name).toBe('Times New Roman');
  });

  it('paints the blank columns between the money block and SITE like the money headers', () => {
    const wb = new ExcelJS.Workbook();
    const ws = wb.addWorksheet('MCC-clv');
    ws.getRow(2).values = [
      'Mã nhà cung cấp',
      'ĐƠN GIÁ TỔNG (Đồng)',
      'Thành tiền check (Đồng)',
      'Thành tiền hóa đơn (Đồng)',
      '',
      '',
      'SITE',
    ];
    ws.getRow(3).getCell(1).value = '2000000007';

    applyBangKeSheetChrome(ws);

    expect(ws.getRow(2).getCell(5).value).toBe('');
    expect(ws.getRow(2).getCell(6).value).toBe('');
    expect(fillOf(ws.getRow(2).getCell(5))).toBe('FFE6E0EC');
    expect(fillOf(ws.getRow(2).getCell(6))).toBe('FFE6E0EC');
    expect(ws.getRow(2).getCell(5).border?.left?.style).toBe('thin');
    expect(fillOf(ws.getRow(2).getCell(7))).toBe('FFF2DCDB');
    expect(ws.getRow(3).getCell(5).border?.left?.style).toBeUndefined();
  });

  it('paints the whole total row when the sheet has no SITE column', () => {
    const wb = new ExcelJS.Workbook();
    const ws = wb.addWorksheet('NPP');
    ws.getRow(2).values = ['Mã nhà cung cấp', 'Số tàu', '5 nhà'];
    ws.getRow(3).getCell(1).value = 'Tổng cộng';

    applyBangKeSheetChrome(ws);

    expect(fillOf(ws.getRow(3).getCell(3))).toBe('FFF2DCDB');
    expect(ws.getRow(3).getCell(3).border?.bottom?.style).toBe('thin');
  });
});
