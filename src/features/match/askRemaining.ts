import { t } from '@/i18n/fr';
import { durationTypedInput } from '@/ui/Stepper';
import { promptText, toast } from '@/ui/feedback';

/** Asks the referee for a remaining time (keyboard). Returns seconds, or null when cancelled/invalid. */
export async function askRemaining(currentMs: number): Promise<number | null> {
  const text = await promptText(t.live.remainingPrompt, {
    initial: durationTypedInput.toText(Math.max(0, Math.round(currentMs / 1000))),
    placeholder: durationTypedInput.hint,
    keyboardType: 'numbers-and-punctuation',
  });
  if (text === null) return null;
  const sec = durationTypedInput.parse(text);
  if (sec === null || sec <= 0) {
    toast(t.common.invalidValue);
    return null;
  }
  return sec;
}
