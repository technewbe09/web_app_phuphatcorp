export interface TripSortFields {
  actualDest: string;
  feeBocXep: number | null;
  truckNo: string;
  dealer: string;
  /** Calendar date `YYYY-MM-DD`, or `''` when the source cell cannot be read. */
  tripDateIso: string;
  invoiceNo: string;
  /** Exact price-frame text. Same plate and date with a different frame is another trip. */
  khungGia: string;
}

/**
 * Calendar date for trip grouping. Unreadable values stay empty so they are
 * not folded into today's trip. Pricing lookups keep their own date key.
 */
export function readableInvoiceDateIso(val: unknown): string {
  if (val instanceof Date) {
    if (Number.isNaN(val.getTime())) return '';
    return val.toISOString().slice(0, 10);
  }
  if (typeof val === 'number' && Number.isFinite(val)) {
    const utcDays = Math.floor(val - 25569);
    const date = new Date(utcDays * 86400 * 1000);
    return date.toISOString().slice(0, 10);
  }
  if (typeof val === 'string') {
    const trimmed = val.trim();
    if (!trimmed) return '';
    if (/^\d{4}-\d{2}-\d{2}/.test(trimmed)) return trimmed.slice(0, 10);
    const parts = trimmed.split(/[/.-]/);
    if (parts.length === 3 && parts[2].length === 4) {
      const month = parts[1].padStart(2, '0');
      const day = parts[0].padStart(2, '0');
      return `${parts[2]}-${month}-${day}`;
    }
  }
  return '';
}

/** Vietnamese text order. Blank values sort after any non-blank value. */
export function compareViText(a: string, b: string): number {
  const left = a.trim();
  const right = b.trim();
  if (!left && !right) return 0;
  if (!left) return 1;
  if (!right) return -1;
  return left.localeCompare(right, 'vi', { sensitivity: 'accent' });
}

function feeValue(fee: number | null | undefined): number {
  return typeof fee === 'number' && Number.isFinite(fee) ? fee : 0;
}

function plateKey(truckNo: string): string {
  return truckNo.trim().slice(-9);
}

/**
 * Same plate order as delivery-data processing: letter prefix, then numeric tail.
 * Compared on the last 9 characters of the trimmed truck number.
 */
function compareVehicleNumbers(a: string, b: string): number {
  const vehicleRegex = /^([A-Z0-9]+)[\s]*(\d+)$/i;
  const matchA = a.match(vehicleRegex);
  const matchB = b.match(vehicleRegex);
  if (!matchA || !matchB) {
    return a.localeCompare(b, undefined, { numeric: true });
  }
  const prefixCompare = matchA[1].localeCompare(matchB[1], undefined, { numeric: true });
  if (prefixCompare !== 0) return prefixCompare;
  return Number(matchA[2]) - Number(matchB[2]);
}

export function comparePlate(a: string, b: string): number {
  const left = plateKey(a);
  const right = plateKey(b);
  if (!left.trim() && !right.trim()) return 0;
  if (!left.trim()) return 1;
  if (!right.trim()) return -1;
  return compareVehicleNumbers(left, right);
}

function compareTripDate(a: string, b: string): number {
  if (!a && !b) return 0;
  if (!a) return 1;
  if (!b) return -1;
  if (a < b) return -1;
  if (a > b) return 1;
  return 0;
}

/** Known frames first. Anything else, including a blank, sorts after them. */
function khungRank(khungGia: string): number {
  switch (khungGia.trim()) {
    case 'Pallet':
      return 0;
    case '>16-23 tấn':
      return 1;
    case '>8-16 tấn':
      return 2;
    case '>2.5-8 tấn':
      return 3;
    case '≤2.5 tấn':
      return 4;
    default:
      return khungGia.trim() ? 5 : 6;
  }
}

export function compareKhungGia(a: string, b: string): number {
  const rank = khungRank(a) - khungRank(b);
  if (rank !== 0) return rank;
  return compareViText(a, b);
}

/** Billing trip: plate + calendar date + exact price frame. */
export function billingTripKey(truckNo: string, tripDateIso: string, khungGia: string): string {
  return `${truckNo.trim()}___${tripDateIso}___${khungGia.trim()}`;
}

function clusterKey(truckNo: string, tripDateIso: string): string {
  return `${truckNo.trim()}___${tripDateIso}`;
}

/** Negative when `a` should represent the trip ahead of `b`. */
function compareInvoice(a: TripSortFields, b: TripSortFields): number {
  const dest = compareViText(a.actualDest, b.actualDest);
  if (dest !== 0) return dest;
  const fee = feeValue(b.feeBocXep) - feeValue(a.feeBocXep);
  if (fee !== 0) return fee;
  return compareViText(a.dealer, b.dealer);
}

function representativeOf(fields: TripSortFields[]): TripSortFields {
  const seen = new Set<string>();
  let best = fields[0];
  for (const field of fields) {
    if (seen.has(field.invoiceNo)) continue;
    seen.add(field.invoiceNo);
    if (compareInvoice(field, best) < 0) best = field;
  }
  return best;
}

interface TripBucket<T> {
  rows: T[];
  fields: TripSortFields[];
  sourceIndex: number;
}

interface TripCluster<T> {
  buckets: TripBucket<T>[];
  fields: TripSortFields[];
  sourceIndex: number;
}

function compareBuckets<T>(a: TripBucket<T>, b: TripBucket<T>): number {
  const left = representativeOf(a.fields);
  const right = representativeOf(b.fields);
  const dest = compareViText(left.actualDest, right.actualDest);
  if (dest !== 0) return dest;
  const fee = feeValue(right.feeBocXep) - feeValue(left.feeBocXep);
  if (fee !== 0) return fee;
  const plate = comparePlate(left.truckNo, right.truckNo);
  if (plate !== 0) return plate;
  const dealer = compareViText(left.dealer, right.dealer);
  if (dealer !== 0) return dealer;
  const date = compareTripDate(left.tripDateIso, right.tripDateIso);
  if (date !== 0) return date;
  return a.sourceIndex - b.sourceIndex;
}

/**
 * Orders whole trips. A trip is plate + date + price frame. Rows inside a
 * trip stay in their original order. Trips that share a plate and date stay
 * together, ordered Pallet, then heavier frames. That cluster's place still
 * comes from its representative invoice: earliest actual destination, then
 * higher loading fee (blank counts as 0), then dealer, plate, and date.
 * A full tie keeps source order.
 */
export function sortByTrip<T>(rows: readonly T[], pick: (row: T) => TripSortFields): T[] {
  const buckets = new Map<string, TripBucket<T>>();
  rows.forEach((row, index) => {
    const fields = pick(row);
    const key = billingTripKey(fields.truckNo, fields.tripDateIso, fields.khungGia);
    let bucket = buckets.get(key);
    if (!bucket) {
      bucket = { rows: [], fields: [], sourceIndex: index };
      buckets.set(key, bucket);
    }
    bucket.rows.push(row);
    bucket.fields.push(fields);
  });

  const clusters = new Map<string, TripCluster<T>>();
  for (const bucket of buckets.values()) {
    const first = bucket.fields[0];
    const key = clusterKey(first.truckNo, first.tripDateIso);
    let cluster = clusters.get(key);
    if (!cluster) {
      cluster = { buckets: [], fields: [], sourceIndex: bucket.sourceIndex };
      clusters.set(key, cluster);
    }
    cluster.buckets.push(bucket);
    cluster.fields.push(...bucket.fields);
    if (bucket.sourceIndex < cluster.sourceIndex) cluster.sourceIndex = bucket.sourceIndex;
  }

  return [...clusters.values()]
    .sort((left, right) => compareBuckets(
      { rows: [], fields: left.fields, sourceIndex: left.sourceIndex },
      { rows: [], fields: right.fields, sourceIndex: right.sourceIndex },
    ))
    .flatMap((cluster) => cluster.buckets
      .sort((left, right) => {
        const khung = compareKhungGia(left.fields[0].khungGia, right.fields[0].khungGia);
        if (khung !== 0) return khung;
        return left.sourceIndex - right.sourceIndex;
      })
      .flatMap((bucket) => bucket.rows));
}
