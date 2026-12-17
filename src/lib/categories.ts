import type { ComponentProps } from 'react';
import type Ionicons from '@expo/vector-icons/Ionicons';

import type { StringKey } from '@/i18n';
import type { CategoryId, RepeatRule } from './types';

type IconName = ComponentProps<typeof Ionicons>['name'];

export interface CategoryDef {
  id: CategoryId;
  label: StringKey;
  icon: IconName;
  color: string;
  /** Sensible defaults so adding an item takes about ten seconds. */
  repeat: RepeatRule;
  alertDays: number[];
  /** Usually paid by auto-debit (EMIs, SIPs, OTT autopay), so the form starts with Auto-debit on. */
  autoPay?: boolean;
  /** Tap-to-fill title ideas, Indian household first. */
  examples: string[];
}

export const CATEGORIES: CategoryDef[] = [
  {
    id: 'insurance',
    label: 'category.insurance',
    icon: 'shield-checkmark',
    color: '#4F46E5',
    repeat: { kind: 'years', every: 1 },
    alertDays: [30, 7, 1, 0],
    examples: ['Health insurance', 'Term insurance', 'LIC premium', 'Car insurance', 'Bike insurance'],
  },
  {
    id: 'travel',
    label: 'category.travel',
    icon: 'airplane',
    color: '#0369A1',
    repeat: { kind: 'none' },
    // Many countries want six months of passport validity, so the first alert comes early.
    alertDays: [180, 90, 30, 7, 0],
    examples: ['Passport renewal', 'Visa expiry', 'OCI card', 'International driving permit', 'Travel insurance', 'Visa appointment'],
  },
  {
    id: 'warranty',
    label: 'category.warranty',
    icon: 'ribbon',
    color: '#059669',
    repeat: { kind: 'none' },
    alertDays: [30, 7, 0],
    examples: ['Phone warranty', 'Laptop warranty', 'AC warranty', 'Fridge warranty', 'Extended warranty'],
  },
  {
    id: 'bookings',
    label: 'category.bookings',
    icon: 'ticket',
    color: '#C2410C',
    repeat: { kind: 'none' },
    alertDays: [7, 1, 0],
    examples: ['Tirumala darshan booking', 'Sabarimala virtual queue', 'Char Dham yatra registration', 'Train ticket booking', 'Flight web check-in', 'Concert or match tickets'],
  },
  {
    id: 'medicines',
    label: 'category.medicines',
    icon: 'medkit',
    color: '#DC2626',
    repeat: { kind: 'days', every: 30 },
    alertDays: [3, 1, 0],
    examples: ['BP tablets refill', 'Diabetes medicine refill', 'Thyroid tablets', 'Vitamin D', 'Inhaler refill'],
  },
  {
    id: 'checkups',
    label: 'category.checkups',
    icon: 'pulse',
    color: '#E11D48',
    repeat: { kind: 'years', every: 1 },
    alertDays: [7, 1, 0],
    examples: ['Annual health check-up', 'Blood test (sugar, thyroid)', 'Full body check-up', 'Dental check-up', 'Eye test', 'Doctor follow-up', 'Child vaccination'],
  },
  {
    id: 'vehicle',
    label: 'category.vehicle',
    icon: 'car-sport',
    color: '#0EA5E9',
    repeat: { kind: 'months', every: 6 },
    alertDays: [7, 1, 0],
    examples: ['PUC certificate', 'Car service', 'Bike service', 'FASTag recharge', 'RC renewal', 'Tyre change'],
  },
  {
    id: 'recharges',
    label: 'category.recharges',
    icon: 'phone-portrait',
    color: '#F97316',
    repeat: { kind: 'days', every: 28 },
    alertDays: [3, 1, 0],
    examples: ['Mobile recharge', 'DTH recharge', 'Broadband bill', 'Electricity bill', 'Water bill', 'Piped gas bill'],
  },
  {
    id: 'subscriptions',
    label: 'category.subscriptions',
    icon: 'tv',
    color: '#9333EA',
    repeat: { kind: 'months', every: 1 },
    alertDays: [3, 1, 0],
    autoPay: true,
    examples: ['Netflix', 'Amazon Prime', 'JioHotstar', 'Spotify', 'YouTube Premium', 'Google One storage', 'Gym membership'],
  },
  {
    id: 'loans',
    label: 'category.loans',
    icon: 'cash',
    color: '#0D9488',
    repeat: { kind: 'months', every: 1 },
    alertDays: [5, 1, 0],
    autoPay: true,
    examples: ['Home loan EMI', 'Car loan EMI', 'Mutual fund SIP', 'Personal loan EMI', 'RD instalment', 'Phone EMI', 'Gold loan renewal'],
  },
  {
    id: 'documents',
    label: 'category.documents',
    icon: 'id-card',
    color: '#7C3AED',
    repeat: { kind: 'none' },
    alertDays: [60, 30, 7, 0],
    examples: ['Driving licence', 'Aadhaar update', 'PAN card', 'Voter ID', 'Trade licence'],
  },
  {
    id: 'cards',
    label: 'category.cards',
    icon: 'card',
    color: '#DB2777',
    repeat: { kind: 'none' },
    alertDays: [30, 7, 0],
    examples: ['Credit card bill', 'Debit card expiry', 'Credit card expiry', 'FD maturity', 'RD instalment'],
  },
  {
    id: 'education',
    label: 'category.education',
    icon: 'school',
    color: '#2563EB',
    repeat: { kind: 'months', every: 3 },
    alertDays: [15, 7, 1, 0],
    examples: ['School fees', 'College fees', 'Tuition fees', 'Exam form', 'Bus fees', 'Admission deadline'],
  },
  {
    id: 'taxes',
    label: 'category.taxes',
    icon: 'document-text',
    color: '#B91C1C',
    repeat: { kind: 'years', every: 1 },
    alertDays: [30, 7, 1, 0],
    examples: ['Income tax return (ITR)', 'Advance tax', 'Property tax', 'GST return', 'Form 16 from employer', 'Professional tax'],
  },
  {
    id: 'kitchen',
    label: 'category.kitchen',
    icon: 'flame',
    color: '#EA580C',
    repeat: { kind: 'days', every: 45 },
    alertDays: [3, 0],
    examples: ['Gas cylinder booking', 'Water can', 'RO filter change', 'Chimney cleaning', 'Gas pipe safety check'],
  },
  {
    id: 'occasions',
    label: 'category.occasions',
    icon: 'gift',
    color: '#E11D48',
    repeat: { kind: 'years', every: 1 },
    alertDays: [7, 1, 0],
    examples: ['Amma birthday', 'Wedding anniversary', 'Nanna birthday', 'Kid birthday', 'Death anniversary (shraddh)'],
  },
  {
    id: 'groceries',
    label: 'category.groceries',
    icon: 'basket',
    color: '#65A30D',
    repeat: { kind: 'none' },
    alertDays: [2, 0],
    examples: ['Milk', 'Vegetables', 'Fruits', 'Rice and atta', 'Cooking oil'],
  },
  {
    id: 'pets',
    label: 'category.pets',
    icon: 'paw',
    color: '#B45309',
    repeat: { kind: 'years', every: 1 },
    alertDays: [7, 1, 0],
    examples: ['Rabies vaccine', 'Deworming', 'Grooming', 'Vet visit', 'Pet food refill'],
  },
  {
    id: 'home',
    label: 'category.home',
    icon: 'home',
    color: '#0891B2',
    repeat: { kind: 'months', every: 11 },
    alertDays: [30, 7, 0],
    examples: ['Rent agreement', 'Water purifier filter', 'AC service', 'Pest control', 'Society maintenance'],
  },
  {
    id: 'custom',
    label: 'category.custom',
    icon: 'sparkles',
    color: '#64748B',
    repeat: { kind: 'none' },
    alertDays: [7, 1, 0],
    examples: [],
  },
];

const byId = new Map(CATEGORIES.map((c) => [c.id, c]));

export function getCategory(id: CategoryId): CategoryDef {
  return byId.get(id) ?? byId.get('custom')!;
}
