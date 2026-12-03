export interface EasyboxLocker {
  id: string;
  name: string;
  city: string;
  county: string;
  address: string;
}

export const EASYBOX_LOCKERS: EasyboxLocker[] = [
  { id: 'eb-buc-1', name: 'Easybox Piața Victoriei', city: 'București', county: 'Sector 1', address: 'Bd. Lascăr Catargiu nr. 2, lângă metrou' },
  { id: 'eb-buc-2', name: 'Easybox Promenada Mall', city: 'București', county: 'Sector 1', address: 'Calea Floreasca nr. 246B' },
  { id: 'eb-buc-3', name: 'Easybox Mega Mall', city: 'București', county: 'Sector 2', address: 'Bd. Pierre de Coubertin nr. 3-5' },
  { id: 'eb-buc-4', name: 'Easybox ParkLake', city: 'București', county: 'Sector 3', address: 'Str. Liviu Rebreanu nr. 4' },
  { id: 'eb-buc-5', name: 'Easybox Sun Plaza', city: 'București', county: 'Sector 4', address: 'Calea Văcărești nr. 391' },
  { id: 'eb-buc-6', name: 'Easybox AFI Cotroceni', city: 'București', county: 'Sector 6', address: 'Bd. General Paul Teodorescu nr. 4' },
  { id: 'eb-cj-1', name: 'Easybox Iulius Mall Cluj', city: 'Cluj-Napoca', county: 'Cluj', address: 'Str. Alexandru Vaida Voevod nr. 53B' },
  { id: 'eb-cj-2', name: 'Easybox Piața Unirii Cluj', city: 'Cluj-Napoca', county: 'Cluj', address: 'Str. Memorandumului nr. 12' },
  { id: 'eb-tm-1', name: 'Easybox Iulius Town Timișoara', city: 'Timișoara', county: 'Timiș', address: 'Piața Consiliul Europei nr. 2' },
  { id: 'eb-is-1', name: 'Easybox Palas Mall Iași', city: 'Iași', county: 'Iași', address: 'Str. Palas nr. 7A' },
  { id: 'eb-bv-1', name: 'Easybox Coresi Brașov', city: 'Brașov', county: 'Brașov', address: 'Str. Zaharia Stancu nr. 1' },
  { id: 'eb-ct-1', name: 'Easybox City Park Constanța', city: 'Constanța', county: 'Constanța', address: 'Bd. Alexandru Lăpușneanu nr. 116C' },
  { id: 'eb-sb-1', name: 'Easybox Promenada Sibiu', city: 'Sibiu', county: 'Sibiu', address: 'Str. Lector nr. 1-3A' },
  { id: 'eb-or-1', name: 'Easybox Lotus Center Oradea', city: 'Oradea', county: 'Bihor', address: 'Str. Nufărului nr. 30' },
  { id: 'eb-dj-1', name: 'Easybox Electroputere Craiova', city: 'Craiova', county: 'Dolj', address: 'Calea București nr. 80' },
];

export interface SavedShippingPreferences {
  deliveryMethod: 'courier' | 'easybox';
  street: string;
  city: string;
  county: string;
  postalCode: string;
  easyboxId: string;
  useCustomEasybox: boolean;
  customEasyboxText: string;
  customEasyboxCity: string;
  isCompany: boolean;
  companyName: string;
  cui: string;
  regCom: string;
}

export const DEFAULT_SHIPPING_PREFS: SavedShippingPreferences = {
  deliveryMethod: 'courier',
  street: '',
  city: '',
  county: 'București',
  postalCode: '',
  easyboxId: EASYBOX_LOCKERS[0].id,
  useCustomEasybox: false,
  customEasyboxText: '',
  customEasyboxCity: '',
  isCompany: false,
  companyName: '',
  cui: '',
  regCom: '',
};

const getShippingStorageKey = (userId?: string | null) =>
  userId ? `evergrow_shipping_prefs_v2_${userId}` : 'evergrow_shipping_prefs_v2_guest';

export function getSavedShippingPrefs(userId?: string | null): SavedShippingPreferences | null {
  if (typeof window === 'undefined') return null;
  try {
    localStorage.removeItem('evergrow_shipping_prefs_v1');
    const raw = localStorage.getItem(getShippingStorageKey(userId));
    if (!raw) return null;
    return { ...DEFAULT_SHIPPING_PREFS, ...JSON.parse(raw) };
  } catch {
    return null;
  }
}

export function saveShippingPrefs(
  prefs: SavedShippingPreferences,
  userId?: string | null
): void {
  if (typeof window === 'undefined') return;
  try {
    localStorage.removeItem('evergrow_shipping_prefs_v1');
    localStorage.setItem(getShippingStorageKey(userId), JSON.stringify(prefs));
  } catch {
    // ignore storage quota errors
  }
}
