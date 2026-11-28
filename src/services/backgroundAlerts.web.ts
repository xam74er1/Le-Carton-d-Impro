import type { AlertThreshold } from '@/domain/types';

/** Web preview: background alerts are not supported. */
export async function prepareBackgroundAlerts(): Promise<void> {}

export async function scheduleBackgroundAlerts(_alerts: { threshold: AlertThreshold; at: number }[]): Promise<void> {}

export async function cancelBackgroundAlerts(): Promise<void> {}
