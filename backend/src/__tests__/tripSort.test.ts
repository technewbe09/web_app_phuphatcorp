import { comparePlate, compareViText, readableInvoiceDateIso, sortByTrip, type TripSortFields } from '../services/bangKeTho/tripSort';

interface Sample extends TripSortFields {
  id: string;
}

function sample(overrides: Partial<Sample> = {}): Sample {
  return {
    id: 'row',
    actualDest: 'An Giang',
    feeBocXep: 100,
    truckNo: '51C 10000',
    dealer: 'Đại lý A',
    tripDateIso: '2026-07-01',
    invoiceNo: 'HD',
    khungGia: '>8-16 tấn',
    ...overrides,
  };
}

function ids(rows: Sample[]): string[] {
  return sortByTrip(rows, (row) => row).map((row) => row.id);
}

describe('sortByTrip', () => {
  it('orders trips by destination, fee, plate, dealer, then date', () => {
    const rows = [
      sample({ id: 'late', tripDateIso: '2026-07-03', truckNo: '51C 10000', invoiceNo: '1' }),
      sample({ id: 'dealer-b', dealer: 'Đại lý B', truckNo: '51C 10000', tripDateIso: '2026-07-01', invoiceNo: '2' }),
      sample({ id: 'high-fee', feeBocXep: 900, truckNo: '60A 20000', invoiceNo: '3' }),
      sample({ id: 'bac', actualDest: 'Bắc Ninh', truckNo: '70C 30000', invoiceNo: '4' }),
      sample({ id: 'early', tripDateIso: '2026-07-01', truckNo: '51C 10000', invoiceNo: '5' }),
      sample({
        id: 'plate-47',
        truckNo: 'PPH-47H 02023',
        tripDateIso: '2026-07-02',
        invoiceNo: '6',
      }),
      sample({
        id: 'plate-85',
        truckNo: 'PPH 85H 01932',
        tripDateIso: '2026-07-02',
        invoiceNo: '7',
      }),
    ];

    expect(ids(rows)).toEqual([
      'high-fee',
      'plate-47',
      'dealer-b',
      'early',
      'late',
      'plate-85',
      'bac',
    ]);
  });

  it('uses the alphabetically first drop as the trip representative and keeps internal order', () => {
    const rows = [
      sample({
        id: 'bn',
        invoiceNo: 'BN',
        actualDest: 'Bắc Ninh',
        feeBocXep: 9000,
        truckNo: '51C 10000',
      }),
      sample({
        id: 'ag-low',
        invoiceNo: 'AG',
        actualDest: 'An Giang',
        feeBocXep: 500,
        truckNo: '51C 10000',
      }),
      sample({
        id: 'ag-line',
        invoiceNo: 'AG',
        actualDest: 'An Giang',
        feeBocXep: 500,
        truckNo: '51C 10000',
      }),
      sample({
        id: 'ag-high',
        invoiceNo: 'HIGH',
        actualDest: 'An Giang',
        feeBocXep: 800,
        truckNo: '60A 20000',
      }),
    ];

    expect(ids(rows)).toEqual(['ag-high', 'bn', 'ag-low', 'ag-line']);
  });

  it('treats a blank fee as zero, sends blank text and blank dates last, and keeps a full tie in source order', () => {
    expect(compareViText('  An Giang ', 'an giang')).toBe(0);
    expect(compareViText('', 'An Giang')).toBeGreaterThan(0);
    expect(compareViText('Đồng Nai', 'Dong Nai')).not.toBe(0);
    expect(comparePlate('', '51C 10000')).toBeGreaterThan(0);
    expect(readableInvoiceDateIso('')).toBe('');
    expect(readableInvoiceDateIso('không phải ngày')).toBe('');
    expect(readableInvoiceDateIso('01/07/2026')).toBe('2026-07-01');

    const rows = [
      sample({ id: 'blank-dest', actualDest: '   ', truckNo: '11A 00001', invoiceNo: '1' }),
      sample({ id: 'blank-fee', feeBocXep: null, dealer: 'B', truckNo: '22B 00002', invoiceNo: '2' }),
      sample({ id: 'zero-fee', feeBocXep: 0, dealer: 'A', truckNo: '22B 00002', tripDateIso: '2026-07-02', invoiceNo: '3' }),
      sample({ id: 'tie-1', truckNo: 'AAA51C 10000', invoiceNo: '4' }),
      sample({ id: 'tie-2', truckNo: 'BBB51C 10000', invoiceNo: '5' }),
      sample({ id: 'no-date', tripDateIso: '', truckNo: 'CCC51C 10000', invoiceNo: '6' }),
      sample({ id: 'blank-plate', truckNo: '   ', invoiceNo: '7' }),
    ];

    expect(ids(rows)).toEqual([
      'tie-1',
      'tie-2',
      'no-date',
      'blank-plate',
      'zero-fee',
      'blank-fee',
      'blank-dest',
    ]);
  });

  it('keeps one plate and date together and orders price frames inside that cluster', () => {
    const rows = [
      sample({ id: 'other', truckNo: '60A 20000', actualDest: 'Cần Thơ', invoiceNo: 'O' }),
      sample({ id: 'big', truckNo: '51C 10000', khungGia: '>16-23 tấn', invoiceNo: 'B', actualDest: 'Bạc Liêu' }),
      sample({ id: 'mid-2', truckNo: '51C 10000', khungGia: '>8-16 tấn', invoiceNo: 'M2' }),
      sample({ id: 'pallet', truckNo: '51C 10000', khungGia: 'Pallet', invoiceNo: 'P', actualDest: 'Đồng Nai' }),
      sample({ id: 'mid-1', truckNo: '51C 10000', khungGia: '>8-16 tấn', invoiceNo: 'M1' }),
      sample({ id: 'small', truckNo: '51C 10000', khungGia: '>2.5-8 tấn', invoiceNo: 'S' }),
      sample({ id: 'odd', truckNo: '51C 10000', khungGia: 'khác', invoiceNo: 'X' }),
    ];

    expect(ids(rows)).toEqual(['pallet', 'big', 'mid-2', 'mid-1', 'small', 'odd', 'other']);
  });
});
