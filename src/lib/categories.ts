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
    id: 'vehicle',
    label: 'category.vehicle',
    icon: 'car-sport',
    color: '#0EA5E9',
    repeat: { kind: 'months', every: 6 },
    alertDays: [7, 1, 0],
    examples: ['PUC certificate', 'Car service', 'Bike service', 'FASTag recharge', 'RC renewal', 'Tyre change'],
  },
  {
    id: 'documents',
    label: 'category.documents',
    icon: 'id-card',
    color: '#7C3AED',
    repeat: { kind: 'none' },
    alertDays: [60, 30, 7, 0],
    examples: ['Driving licence', 'Passport', 'Aadhaar update', 'Trade licence', 'Visa'],
  },
  {
    id: 'cards',
    label: 'category.cards',
    icon: 'card',
    color: '#DB2777',
    repeat: { kind: 'none' },
    alertDays: [30, 7, 0],
    examples: ['Credit card bill', 'Debit card expiry', 'Credit card expiry', 'FD maturity', 'Loan EMI'],
  },
  {
    id: 'recharges',
    label: 'category.recharges',
    icon: 'phone-portrait',
    color: '#F97316',
    repeat: { kind: 'days', every: 28 },
    alertDays: [3, 1, 0],
    examples: ['Mobile recharge', 'DTH recharge', 'Broadband bill', 'Electricity bill', 'Gas cylinder', 'OTT subscription'],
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
    examples: ['Full body check-up', 'Dental check-up', 'Eye test', 'Doctor follow-up', 'Child vaccination'],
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
    examples: ['Rent agreement', 'Water purifier filter', 'AC service', 'Pest control', 'Property tax'],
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
