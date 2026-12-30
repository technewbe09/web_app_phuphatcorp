import ExcelJS from 'exceljs';

const BLACK = 'FF000000';
const RED = 'FFFF0000';
const WHITE = 'FFFFFFFF';
const YELLOW = 'FFFFFF00';
const LAVENDER = 'FFE6E0EC';
const DEST_PINK = 'FFE6B9B8';
const TRIP_ORANGE = 'FFFAC090';
const ROUND_ORANGE = 'FFFCD5B5';
const GREEN = 'FF92D050';
const TOTAL_PINK = 'FFF2DCDB';
const HOUSE_GREEN = 'FF00B050';
const GRAY = 'FFA9A9A9';

const THIN_BLACK: ExcelJS.Border = { style: 'thin', color: { argb: BLACK } };
const BOX_BORDER: Partial<ExcelJS.Borders> = {
  top: THIN_BLACK,
  left: THIN_BLACK,
  bottom: THIN_BLACK,
  right: THIN_BLACK,
};

type HeaderRole =
  | 'identity'
  | 'vehicle'
  | 'dealer'
  | 'weight'
  | 'money'
  | 'amountCheck'
  | 'amountInvoice'
  | 'actualDest'
  | 'feeDest'
  | 'tripWeight'
  | 'roundMt'
  | 'fiveHouses'
  | 'invoiceText'
  | 'site'
  | 'zone'
  | 'lineCount'
  | 'adjustInvoice'
  | 'house';

interface HeaderPaint {
  fill: string;
  size: number;
  color: string;
  border: boolean;
}

const PAINT: Record<HeaderRole, HeaderPaint> = {
  identity: { fill: YELLOW, size: 11, color: BLACK, border: false },
  vehicle: { fill: LAVENDER, size: 8, color: BLACK, border: true },
  dealer: { fill: LAVENDER, size: 8, color: BLACK, border: true },
  weight: { fill: LAVENDER, size: 8, color: BLACK, border: true },
  money: { fill: LAVENDER, size: 8, color: BLACK, border: true },
  amountCheck: { fill: LAVENDER, size: 8, color: BLACK, border: true },
  amountInvoice: { fill: LAVENDER, size: 8, color: BLACK, border: true },
  actualDest: { fill: DEST_PINK, size: 8, color: BLACK, border: true },
  feeDest: { fill: GREEN, size: 8, color: BLACK, border: true },
  tripWeight: { fill: TRIP_ORANGE, size: 8, color: RED, border: true },
  roundMt: { fill: ROUND_ORANGE, size: 8, color: RED, border: true },
  fiveHouses: { fill: GREEN, size: 8, color: RED, border: true },
  invoiceText: { fill: YELLOW, size: 9, color: RED, border: true },
  site: { fill: TOTAL_PINK, size: 8, color: BLACK, border: true },
  zone: { fill: TOTAL_PINK, size: 8, color: BLACK, border: true },
  lineCount: { fill: TOTAL_PINK, size: 11, color: RED, border: true },
  adjustInvoice: { fill: TOTAL_PINK, size: 8, color: RED, border: true },
  house: { fill: HOUSE_GREEN, size: 11, color: WHITE, border: false },
};

const GRAY_ROLES = new Set<HeaderRole>(['dealer', 'actualDest', 'feeDest', 'amountCheck', 'amountInvoice']);
const MONEY_BAND = new Set<HeaderRole>(['money', 'amountCheck', 'amountInvoice']);

const ROLE_BY_KEY: Record<string, HeaderRole> = {
  'mã nhà cung cấp': 'identity',
  'số hóa đơn': 'identity',
  'ngày hóa đơn': 'identity',
  'ngày': 'identity',
  'mã khách hàng': 'identity',
  'tên khách hàng': 'identity',
  'địa chỉ giao hàng': 'identity',
  'khung giá': 'identity',
  'khung tải': 'identity',
  'đơn vị tính': 'identity',
  'mã hàng hóa': 'identity',
  'tên hàng hóa (vie)': 'identity',
  'tên hàng hóa (en)': 'identity',
  'mã liên hệ giao hàng': 'identity',
  'mã dvt': 'identity',
  'số lượng (dvt bán hàng)': 'identity',
  'sp trọng lượng net': 'identity',
  'hđ trọng lượng (net)': 'identity',
  'tài xế': 'identity',
  'thông tin bổ sung': 'identity',
  'slot': 'identity',
  'diễn giải': 'identity',
  'channel': 'identity',
  'subchannel': 'identity',
  'slotno': 'identity',
  'user tạo hđ': 'identity',
  'user tạo pxk': 'identity',
  'po number': 'identity',
  'warehouse no': 'identity',
  'warehouse name': 'identity',
  'phiếu xk': 'identity',
  'chứng từ ghi sổ': 'identity',
  'số seri': 'identity',
  'loại hàng': 'identity',
  'tuyến cũ': 'identity',
  'tuyến mới': 'identity',
  'tuyến lên hóa đơn': 'identity',
  'số xe': 'vehicle',
  'số tàu': 'vehicle',
  'đại lý': 'dealer',
  'trọng lượng (tấn/hóa đơn)': 'weight',
  'tấn/ hóa đơn': 'weight',
  'trọng lượng (tấn/chuyến)': 'weight',
  'tấn/ chuyến': 'weight',
  'đơn giá vận chuyển': 'money',
  'đơn giá': 'money',
  'phí bốc xếp': 'money',
  'phụ phí giao hàng': 'money',
  'phí chuyển tải': 'money',
  'phí ghép điểm': 'money',
  'đơn giá tổng': 'money',
  'thành tiền sau hóa đơn': 'money',
  'chênh lệch': 'money',
  'thành tiền check': 'amountCheck',
  'thành tiền hóa đơn': 'amountInvoice',
  'điểm giao hàng thực tế': 'actualDest',
  'điểm giao hàng tính phí': 'feeDest',
  'tổng trọng lượng chuyến': 'tripWeight',
  'round (mt)': 'roundMt',
  'round(mt)': 'roundMt',
  '5 nhà': 'fiveHouses',
  'site': 'site',
  'khu vực': 'zone',
  'số dòng trên hđ': 'lineCount',
  'điều chỉnh hóa đơn': 'adjustInvoice',
  'clf': 'house',
  'vfm': 'house',
  'mcc': 'house',
  'clv': 'house',
  'ndfc': 'house',
  'gạo': 'house',
};

interface HeaderLayout {
  lastCol: number;
  siteCol: number;
  grayCols: number[];
}

function cellText(value: ExcelJS.CellValue): string {
  if (value == null) return '';
  if (typeof value === 'string') return value;
  if (typeof value === 'number' || typeof value === 'boolean') return String(value);
  if (value instanceof Date) return '';
  if (typeof value === 'object') {
    if ('richText' in value && Array.isArray(value.richText)) {
      return value.richText.map((part) => part.text).join('');
    }
    if ('text' in value && typeof value.text === 'string') return value.text;
  }
  return '';
}

function collapsed(value: string): string {
  return value.replace(/\s+/g, ' ').trim();
}

function resolveRole(raw: string): HeaderRole | null {
  const label = collapsed(raw);
  if (!label) return null;
  if (label.toLowerCase() === 'hóa đơn') {
    return label === 'Hóa đơn' ? 'invoiceText' : 'identity';
  }
  const key = label.toLowerCase().replace(/ \(đồng\)$/, '');
  return ROLE_BY_KEY[key] ?? null;
}

function isHeaderRow(row: ExcelJS.Row): boolean {
  let hasSupplier = false;
  let hasStt = false;
  let hasTruck = false;
  row.eachCell({ includeEmpty: false }, (cell) => {
    const key = collapsed(cellText(cell.value)).toLowerCase();
    if (key === 'mã nhà cung cấp') hasSupplier = true;
    if (key === 'stt') hasStt = true;
    if (key === 'số xe') hasTruck = true;
  });
  return hasSupplier || (hasStt && hasTruck);
}

function isTotalRow(row: ExcelJS.Row): boolean {
  for (let col = 1; col <= 8; col += 1) {
    const key = collapsed(cellText(row.getCell(col).value)).toLowerCase();
    if (key === 'tổng cộng' || key === 'tổng cộng a' || key === 'tổng cộng b') return true;
  }
  return false;
}

function paintHeaderCell(cell: ExcelJS.Cell, role: HeaderRole): void {
  const paint = PAINT[role];
  cell.font = {
    name: 'Times New Roman',
    size: paint.size,
    bold: true,
    color: { argb: paint.color },
  };
  cell.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true };
  cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: paint.fill } };
  if (paint.border) cell.border = BOX_BORDER;
}

function paintHeaderRow(row: ExcelJS.Row): HeaderLayout {
  const layout: HeaderLayout = { lastCol: 0, siteCol: 0, grayCols: [] };
  let lastMoneyCol = 0;
  row.height = 32;
  row.eachCell({ includeEmpty: false }, (cell, col) => {
    const text = cellText(cell.value);
    if (!collapsed(text)) return;
    layout.lastCol = Math.max(layout.lastCol, col);
    const role = resolveRole(text);
    if (!role) return;
    if (role === 'site') layout.siteCol = col;
    if (MONEY_BAND.has(role)) lastMoneyCol = Math.max(lastMoneyCol, col);
    if (GRAY_ROLES.has(role)) layout.grayCols.push(col);
    paintHeaderCell(cell, role);
  });
  if (layout.siteCol > lastMoneyCol + 1) {
    for (let col = lastMoneyCol + 1; col < layout.siteCol; col += 1) {
      const cell = row.getCell(col);
      if (collapsed(cellText(cell.value))) continue;
      paintHeaderCell(cell, 'money');
    }
  }
  return layout;
}

function paintDataRow(row: ExcelJS.Row, layout: HeaderLayout): void {
  const graySide: ExcelJS.Border = { style: 'thin', color: { argb: GRAY } };
  for (const col of layout.grayCols) {
    row.getCell(col).border = { left: graySide, right: graySide };
  }
}

function paintTotalRow(row: ExcelJS.Row, layout: HeaderLayout): void {
  const pinkUntil = layout.siteCol > 0 ? layout.siteCol - 1 : layout.lastCol;
  for (let col = 1; col <= layout.lastCol; col += 1) {
    const cell = row.getCell(col);
    cell.font = { name: 'Times New Roman', size: 11, bold: true, color: { argb: BLACK } };
    cell.border = BOX_BORDER;
    if (col <= pinkUntil) {
      cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: TOTAL_PINK } };
    }
  }
}

/** Paint header colors, data side borders, and total-row fills on one generated sheet. */
export function applyBangKeSheetChrome(ws: ExcelJS.Worksheet): void {
  let layout: HeaderLayout | null = null;
  ws.eachRow({ includeEmpty: false }, (row) => {
    if (isHeaderRow(row)) {
      layout = paintHeaderRow(row);
      return;
    }
    if (!layout || layout.lastCol === 0) return;
    if (isTotalRow(row)) {
      paintTotalRow(row, layout);
      return;
    }
    paintDataRow(row, layout);
  });
}
