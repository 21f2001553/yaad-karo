/**
 * In-app toasts and confirm boxes, instead of the browser's alert() and
 * confirm() pop-ups. ui.tsx calls these; FeedbackHost draws them.
 */
export interface Toast {
  id: number;
  message: string;
}

export interface Confirm {
  message: string;
  confirmLabel: string;
  cancelLabel: string;
  onConfirm: () => void;
}

let toasts: Toast[] = [];
let confirmBox: Confirm | null = null;
let nextId = 1;
const listeners = new Set<() => void>();

const emit = () => {
  for (const l of listeners) l();
};

export function subscribeFeedback(l: () => void) {
  listeners.add(l);
  return () => {
    listeners.delete(l);
  };
}

export const getToasts = () => toasts;
export const getConfirm = () => confirmBox;
export const hasFeedbackHost = () => listeners.size > 0;

export function showToast(message: string, ms = 3800) {
  const id = nextId++;
  toasts = [...toasts.slice(-2), { id, message }];
  emit();
  setTimeout(() => dismissToast(id), ms);
}

export function dismissToast(id: number) {
  toasts = toasts.filter((t) => t.id !== id);
  emit();
}

export function askConfirm(c: Confirm) {
  confirmBox = c;
  emit();
}

export function closeConfirm(confirmed: boolean) {
  const c = confirmBox;
  confirmBox = null;
  emit();
  if (confirmed) c?.onConfirm();
}
