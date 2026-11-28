import type { KeyboardTypeOptions } from 'react-native';
import { create } from 'zustand';

/**
 * Global toasts and dialogs. Native `Alert` does nothing in the browser preview,
 * so every confirmation goes through this store and <FeedbackHost/>.
 */

export interface ToastAction {
  label: string;
  onPress: () => void;
}

export interface Toast {
  id: number;
  message: string;
  action?: ToastAction;
  durationMs: number;
}

export interface DialogOption<T> {
  value: T;
  label: string;
  tone?: 'default' | 'primary' | 'danger';
  color?: string;
}

export type Dialog =
  | {
      kind: 'choice';
      title: string;
      message?: string;
      options: DialogOption<string>[];
      resolve: (value: string | null) => void;
    }
  | {
      kind: 'prompt';
      title: string;
      placeholder?: string;
      initial?: string;
      multiline?: boolean;
      keyboardType?: KeyboardTypeOptions;
      resolve: (value: string | null) => void;
    };

interface FeedbackState {
  toast: Toast | null;
  dialog: Dialog | null;
  showToast: (message: string, options?: { action?: ToastAction; durationMs?: number }) => void;
  hideToast: () => void;
  openDialog: (dialog: Dialog) => void;
  closeDialog: () => void;
}

let toastCounter = 0;

export const useFeedbackStore = create<FeedbackState>()((set) => ({
  toast: null,
  dialog: null,
  showToast: (message, options) =>
    set({ toast: { id: ++toastCounter, message, action: options?.action, durationMs: options?.durationMs ?? 3500 } }),
  hideToast: () => set({ toast: null }),
  openDialog: (dialog) => set({ dialog }),
  closeDialog: () => set({ dialog: null }),
}));

export function toast(message: string, options?: { action?: ToastAction; durationMs?: number }): void {
  useFeedbackStore.getState().showToast(message, options);
}

/** Shows a toast with an "Annuler" action (5 s). */
export function toastWithUndo(message: string, undoLabel: string, onUndo: () => void): void {
  toast(message, { action: { label: undoLabel, onPress: onUndo }, durationMs: 5000 });
}

export function choose<T extends string>(
  title: string,
  options: DialogOption<T>[],
  message?: string,
): Promise<T | null> {
  return new Promise((resolve) => {
    useFeedbackStore.getState().openDialog({
      kind: 'choice',
      title,
      message,
      options,
      resolve: resolve as (value: string | null) => void,
    });
  });
}

export async function confirm(
  title: string,
  { confirmLabel, cancelLabel, destructive = false, message }: { confirmLabel: string; cancelLabel: string; destructive?: boolean; message?: string },
): Promise<boolean> {
  const answer = await choose(
    title,
    [
      { value: 'cancel', label: cancelLabel },
      { value: 'ok', label: confirmLabel, tone: destructive ? 'danger' : 'primary' },
    ],
    message,
  );
  return answer === 'ok';
}

export function promptText(
  title: string,
  {
    placeholder,
    initial,
    multiline,
    keyboardType,
  }: { placeholder?: string; initial?: string; multiline?: boolean; keyboardType?: KeyboardTypeOptions } = {},
): Promise<string | null> {
  return new Promise((resolve) => {
    useFeedbackStore.getState().openDialog({ kind: 'prompt', title, placeholder, initial, multiline, keyboardType, resolve });
  });
}
