export const SERVICES = [
  { id: 'visits', title: 'Visits & Walks', price: 'From £16', badge: 'Flexible', desc: 'One-off, daily, or every-other-day visits; choose duration and pet routine.' },
  { id: 'sitter-home', title: 'Stay at Sitter Home', price: '£50 / night', badge: 'Boarding', desc: 'Multi-day stays near central Brighton with calm supervision.' },
  { id: 'owner-home', title: 'Stay at Pet Home', price: '£58 / night', badge: 'House-sitting', desc: 'Overnight in-home care so your pet keeps their exact space.' },
];
export const FREQUENCIES = [
  { id: 'one-off', label: 'One-off visit' },
  { id: 'daily', label: 'Every day' },
  { id: 'every-two-days', label: 'Every two days' },
  { id: 'multi-day-stay', label: 'Multi-day stay' },
];
export const DURATIONS = ['30 min', '45 min', '60 min', 'Overnight (24h)'];
export const LOCATIONS = ['Pet home (in-home)', 'Sitter home (boarding)', 'Flexible / discuss'];
export const ST_PETERS_REF = { lat: 50.8295, lng: -0.1367, label: "St Peter's Church, Brighton" };
export const TRAVEL_BANDS = [
  { maxKm: 2.5, id: 'band-0', label: 'Included (~10 min area)', feeRange: '£0', fee: 0 },
  { maxKm: 6.5, id: 'band-1', label: 'Wider Brighton / Hove', feeRange: '£5–£8', fee: 5 },
  { maxKm: Infinity, id: 'band-2', label: 'Far outskirts / quote', feeRange: '£12+', fee: 12 },
];
