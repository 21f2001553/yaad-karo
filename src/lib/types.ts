/**
 * Core data model for Yaad Karo.
 *
 * Dates are stored as local calendar days in `YYYY-MM-DD` form, because a
 * renewal is due on a day, not at an instant. Times only appear when we
 * schedule a phone notification.
 */

export type CategoryId =
  | 'insurance'
  | 'travel'
  | 'bookings'
  | 'vehicle'
  | 'documents'
  | 'cards'
  | 'recharges'
  | 'warranty'
  | 'medicines'
  | 'checkups'
  | 'groceries'
  | 'pets'
  | 'home'
  | 'subscriptions'
  | 'loans'
  | 'education'
  | 'taxes'
  | 'kitchen'
  | 'occasions'
  | 'custom';

export type RepeatRule =
  | { kind: 'none' }
  | { kind: 'days'; every: number }
  | { kind: 'months'; every: number }
  | { kind: 'years'; every: number };

export type ReminderStatus = 'active' | 'done';

export interface Reminder {
  id: string;
  title: string;
  category: CategoryId;
  /** Who or what this belongs to: "Me", "Amma", "Bike", "Bruno" ... */
  person: string;
  /** Local day, YYYY-MM-DD. */
  dueDate: string;
  repeat: RepeatRule;
  /** Days before the due date to alert on. 0 means on the day. */
  alertDays: number[];
  amount?: number;
  provider?: string;
  notes?: string;
  /** Paid automatically: EMI mandate, SIP, autopay or standing instruction. */
  autoPay?: boolean;
  /** Which bank account or card it is debited from, e.g. "HDFC savings" or "SBI ••1234". Never a full number. */
  payFrom?: string;
  status: ReminderStatus;
  createdAt: string;
  updatedAt: string;
  /** Last time the user pressed "Renewed", ISO timestamp. */
  lastRenewedAt?: string;
}

export type ReminderDraft = Omit<Reminder, 'id' | 'createdAt' | 'updatedAt' | 'status'> & {
  status?: ReminderStatus;
};

export type Urgency = 'overdue' | 'week' | 'month' | 'later' | 'done';
