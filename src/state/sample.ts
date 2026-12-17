import { addDays, addMonths, today } from '@/lib/dates';
import type { ReminderDraft } from '@/lib/types';

/** A realistic Indian household, so the app can be explored in seconds. */
export function sampleReminders(): ReminderDraft[] {
  const d = today();
  return [
    { title: 'Bike insurance', category: 'insurance', person: 'Me', dueDate: addDays(d, 5), repeat: { kind: 'years', every: 1 }, alertDays: [30, 7, 1, 0], amount: 1850, provider: 'ICICI Lombard' },
    { title: 'Health insurance', category: 'insurance', person: 'Everyone', dueDate: addDays(d, 42), repeat: { kind: 'years', every: 1 }, alertDays: [30, 7, 1, 0], amount: 24500, provider: 'Star Health' },
    { title: 'Mobile recharge', category: 'recharges', person: 'Amma', dueDate: addDays(d, 1), repeat: { kind: 'days', every: 28 }, alertDays: [3, 1, 0], amount: 299, provider: 'Jio' },
    { title: 'Electricity bill', category: 'recharges', person: 'Home', dueDate: addDays(d, -2), repeat: { kind: 'months', every: 1 }, alertDays: [3, 1, 0] },
    { title: 'PUC certificate', category: 'vehicle', person: 'Car', dueDate: addDays(d, 12), repeat: { kind: 'months', every: 6 }, alertDays: [7, 1, 0] },
    { title: 'Car service', category: 'vehicle', person: 'Car', dueDate: addDays(d, 70), repeat: { kind: 'months', every: 6 }, alertDays: [7, 1, 0], provider: 'Maruti service centre' },
    { title: 'Driving licence', category: 'documents', person: 'Me', dueDate: addMonths(d, 14), repeat: { kind: 'none' }, alertDays: [60, 30, 7, 0] },
    { title: 'Credit card bill', category: 'cards', person: 'Me', dueDate: addDays(d, 9), repeat: { kind: 'months', every: 1 }, alertDays: [3, 1, 0], notes: 'Card ending 4821' },
    { title: 'BP tablets refill', category: 'medicines', person: 'Nanna', dueDate: addDays(d, 3), repeat: { kind: 'days', every: 30 }, alertDays: [3, 1, 0] },
    { title: 'Rabies vaccine', category: 'pets', person: 'Bruno', dueDate: addDays(d, 25), repeat: { kind: 'years', every: 1 }, alertDays: [7, 1, 0] },
    { title: 'Laptop warranty', category: 'warranty', person: 'Me', dueDate: addMonths(d, 4), repeat: { kind: 'none' }, alertDays: [30, 7, 0], provider: 'Dell' },
    { title: 'Rent agreement', category: 'home', person: 'Home', dueDate: addMonths(d, 3), repeat: { kind: 'months', every: 11 }, alertDays: [30, 7, 0] },
    { title: 'Home loan EMI', category: 'loans', person: 'Me', dueDate: addDays(d, 6), repeat: { kind: 'months', every: 1 }, alertDays: [5, 1, 0], amount: 32400, provider: 'HDFC Bank', autoPay: true, payFrom: 'HDFC savings' },
    { title: 'Mutual fund SIP', category: 'loans', person: 'Me', dueDate: addDays(d, 11), repeat: { kind: 'months', every: 1 }, alertDays: [3, 1, 0], amount: 5000, autoPay: true, payFrom: 'HDFC savings' },
    { title: 'Netflix', category: 'subscriptions', person: 'Everyone', dueDate: addDays(d, 14), repeat: { kind: 'months', every: 1 }, alertDays: [3, 1, 0], amount: 649, autoPay: true, payFrom: 'ICICI credit card' },
    { title: 'Full body check-up', category: 'checkups', person: 'Amma', dueDate: addDays(d, 18), repeat: { kind: 'years', every: 1 }, alertDays: [7, 1, 0] },
  ];
}
