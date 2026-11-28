import { ExternalLink } from 'lucide-react-native';
import { Linking, StyleSheet } from 'react-native';

import { t } from '@/i18n/fr';
import { usePalette } from '@/ui/appearance';
import { Card } from '@/ui/Card';
import { toast } from '@/ui/feedback';
import { Row } from '@/ui/Section';
import { spacing } from '@/ui/tokens';

/** Source sheet of the refereeing signs (pictograms and descriptions). */
export const SIGNS_SHEET_URL = 'https://restonscalmes.com/wp-content/uploads/2013/09/signesdarbitrageimpro.pdf';
export const LILANN_URL = 'http://lilann.free.fr';

function open(url: string) {
  Linking.openURL(url).catch(() => toast(t.credits.openError));
}

function LinkRow({ label, hint, url }: { label: string; hint: string; url: string }) {
  const p = usePalette();
  return <Row label={label} hint={hint} onPress={() => open(url)} icon={<ExternalLink size={18} color={p.primary} />} />;
}

/** Credit for the refereeing signs, shown with the signs and in the credits section. */
export function SignsCredit() {
  return (
    <Card style={styles.card}>
      <LinkRow label={t.credits.signs} hint={`${t.credits.signsBody} · ${t.credits.openSheet}`} url={SIGNS_SHEET_URL} />
      <LinkRow label={t.credits.lilann} hint={t.credits.lilannHint} url={LILANN_URL} />
    </Card>
  );
}

/** Full credits list of the app. */
export function CreditsCard() {
  return (
    <Card style={styles.card}>
      <LinkRow label={t.credits.signs} hint={`${t.credits.signsBody} · ${t.credits.openSheet}`} url={SIGNS_SHEET_URL} />
      <LinkRow label={t.credits.lilann} hint={t.credits.lilannHint} url={LILANN_URL} />
      <Row label={t.credits.categories} hint={t.credits.categoriesBody} />
      <Row label={t.credits.fonts} hint={t.credits.fontsBody} />
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { paddingHorizontal: spacing.lg, paddingVertical: spacing.xs },
});
