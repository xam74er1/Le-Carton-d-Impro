import Constants from 'expo-constants';
import { router } from 'expo-router';
import { ChevronRight, Download, RotateCcw, Trash2, Upload } from 'lucide-react-native';
import { StyleSheet, View } from 'react-native';

import type { AlertThreshold, VibrationSettings } from '@/domain/types';
import { CreditsCard } from '@/features/settings/Credits';
import { exportData, importData, resetAllData } from '@/features/settings/dataActions';
import { t } from '@/i18n/fr';
import { formatDuration, formatMinutes } from '@/i18n/format';
import { vibrate } from '@/services/vibration';
import { useLibraryStore } from '@/stores/libraryStore';
import { useSettingsStore } from '@/stores/settingsStore';
import { usePalette } from '@/ui/appearance';
import { Button } from '@/ui/Button';
import { Card } from '@/ui/Card';
import { confirm, toast } from '@/ui/feedback';
import { Row, SectionHeader } from '@/ui/Section';
import { SegmentedTabs } from '@/ui/SegmentedTabs';
import { Screen } from '@/ui/Screen';
import { durationTypedInput, minutesTypedInput, Stepper } from '@/ui/Stepper';
import { Toggle } from '@/ui/Toggle';
import { TopBar } from '@/ui/TopBar';
import { Txt } from '@/ui/Txt';
import { spacing } from '@/ui/tokens';

const ALERT_ROWS: { key: keyof VibrationSettings; label: string; threshold: AlertThreshold }[] = [
  { key: 'at120', label: t.settings.alert2min, threshold: 120 },
  { key: 'at60', label: t.settings.alert1min, threshold: 60 },
  { key: 'at30', label: t.settings.alert30s, threshold: 30 },
  { key: 'at10', label: t.settings.alert10s, threshold: 10 },
  { key: 'atEnd', label: t.settings.alertEnd, threshold: 0 },
];

export function SettingsScreen() {
  const p = usePalette();
  const settings = useSettingsStore((s) => s.settings);
  const update = useSettingsStore((s) => s.update);
  const updateVibrations = useSettingsStore((s) => s.updateVibrations);
  const v = settings.vibrations;

  const deleteThemes = async () => {
    const count = useLibraryStore.getState().themes.length;
    if (count === 0) return toast(t.settings.noThemes);
    const ok = await confirm(t.settings.deleteThemesConfirm(count), { confirmLabel: t.common.delete, cancelLabel: t.common.cancel, destructive: true });
    if (!ok) return;
    useLibraryStore.getState().deleteAllThemes();
    toast(t.settings.themesDeleted);
  };

  const deleteCategories = async () => {
    const count = useLibraryStore.getState().categories.filter((c) => !c.isSystem).length;
    if (count === 0) return toast(t.settings.noCategories);
    const ok = await confirm(t.settings.deleteCategoriesConfirm(count), { confirmLabel: t.common.delete, cancelLabel: t.common.cancel, destructive: true });
    if (!ok) return;
    useLibraryStore.getState().deleteAllCategories();
    toast(t.settings.categoriesDeleted);
  };

  const reset = async () => {
    const first = await confirm(t.settings.resetConfirm, { confirmLabel: t.settings.resetData, cancelLabel: t.common.cancel, destructive: true });
    if (!first) return;
    const second = await confirm(t.settings.resetConfirm2, { confirmLabel: t.settings.resetData, cancelLabel: t.common.cancel, destructive: true });
    if (second) resetAllData();
  };

  return (
    <Screen bottomInset={false} header={<TopBar title={t.settings.title} onBack={router.canGoBack() ? undefined : null} />}>
      <SectionHeader title={t.settings.notifications} />
      <Card style={styles.card}>
        <Row label={t.settings.vibrations}>
          <Toggle value={v.enabled} onChange={(enabled) => updateVibrations({ enabled })} label={t.settings.vibrations} />
        </Row>
        {ALERT_ROWS.map((row) => (
          <Row key={row.key} label={row.label}>
            <Button label={t.common.test} variant="ghost" size="small" onPress={() => vibrate(row.threshold)} />
            <Toggle
              value={v[row.key]}
              disabled={!v.enabled}
              onChange={(value) => updateVibrations({ [row.key]: value })}
              label={row.label}
            />
          </Row>
        ))}
        <Row label={t.settings.globalTimerVibrations}>
          <Toggle
            value={v.globalTimer}
            disabled={!v.enabled}
            onChange={(globalTimer) => updateVibrations({ globalTimer })}
            label={t.settings.globalTimerVibrations}
          />
        </Row>
      </Card>

      <SectionHeader title={t.settings.match} />
      <Card style={styles.card}>
        <Row label={t.settings.caucusDuration}>
          <Stepper compact value={settings.caucusSec} onChange={(caucusSec) => update({ caucusSec })} min={5} max={120} step={5} format={formatDuration} label={t.settings.caucusDuration} typed={durationTypedInput} />
        </Row>
        <Row label={t.settings.autoStartPlay}>
          <Toggle value={settings.autoStartPlayAfterCaucus} onChange={(autoStartPlayAfterCaucus) => update({ autoStartPlayAfterCaucus })} label={t.settings.autoStartPlay} />
        </Row>
        <Row label={t.settings.defaultThemeDuration}>
          <Stepper compact value={settings.defaultThemeDurationSec} onChange={(defaultThemeDurationSec) => update({ defaultThemeDurationSec })} min={15} max={1200} step={15} format={formatDuration} label={t.settings.defaultThemeDuration} typed={durationTypedInput} />
        </Row>
        <Row label={t.settings.defaultGlobalDuration}>
          <Stepper compact value={settings.defaultGlobalDurationMin} onChange={(defaultGlobalDurationMin) => update({ defaultGlobalDurationMin })} min={5} max={180} step={5} format={formatMinutes} label={t.settings.defaultGlobalDuration} typed={minutesTypedInput} />
        </Row>
        <Row label={t.settings.keepScreenOn}>
          <Toggle value={settings.keepScreenOn} onChange={(keepScreenOn) => update({ keepScreenOn })} label={t.settings.keepScreenOn} />
        </Row>
        <Row label={t.settings.pointsByDefault}>
          <Toggle value={settings.pointsEnabledByDefault} onChange={(pointsEnabledByDefault) => update({ pointsEnabledByDefault })} label={t.settings.pointsByDefault} />
        </Row>
        <Row label={t.settings.foulPenalty}>
          <Toggle
            value={settings.foulPenalty.enabled}
            onChange={(enabled) => update({ foulPenalty: { ...settings.foulPenalty, enabled } })}
            label={t.settings.foulPenalty}
          />
        </Row>
        {settings.foulPenalty.enabled ? (
          <Row label={t.settings.foulsPerPoint}>
            <Stepper
              compact
              value={settings.foulPenalty.foulsPerPoint}
              onChange={(foulsPerPoint) => update({ foulPenalty: { ...settings.foulPenalty, foulsPerPoint } })}
              min={1}
              max={10}
              step={1}
              format={String}
              label={t.settings.foulsPerPoint}
            />
          </Row>
        ) : null}
      </Card>

      <SectionHeader title={t.settings.content} />
      <Card style={styles.card}>
        <Row label={t.settings.manageCategories} onPress={() => router.push({ pathname: '/manage', params: { kind: 'categories' } })}>
          <ChevronRight color={p.textMuted} />
        </Row>
        <Row label={t.settings.manageFamilies} onPress={() => router.push({ pathname: '/manage', params: { kind: 'families' } })}>
          <ChevronRight color={p.textMuted} />
        </Row>
      </Card>

      <SectionHeader title={t.settings.appearance} />
      <SegmentedTabs
        options={[
          { value: 'light', label: t.settings.light },
          { value: 'dark', label: t.settings.dark },
          { value: 'system', label: t.settings.system },
        ]}
        value={settings.appearance}
        onChange={(appearance) => update({ appearance })}
      />

      <SectionHeader title={t.settings.data} />
      <View style={styles.dataButtons}>
        <Button label={t.settings.exportData} variant="secondary" icon={<Upload size={18} color={p.primaryDark} />} onPress={exportData} />
        <Button label={t.settings.importData} variant="secondary" icon={<Download size={18} color={p.primaryDark} />} onPress={importData} />
      </View>

      <SectionHeader title={t.settings.dangerZone} />
      <View style={styles.dataButtons}>
        <Button label={t.settings.deleteThemes} variant="outline" icon={<Trash2 size={18} color={p.danger} />} onPress={deleteThemes} />
        <Button label={t.settings.deleteCategories} variant="outline" icon={<Trash2 size={18} color={p.danger} />} onPress={deleteCategories} />
        <Button label={t.settings.resetData} variant="outline" icon={<RotateCcw size={18} color={p.danger} />} onPress={reset} />
      </View>

      <SectionHeader title={t.settings.developer} />
      <Card style={styles.card}>
        <Row label={t.settings.showAlertToasts}>
          <Toggle value={settings.showAlertToasts} onChange={(showAlertToasts) => update({ showAlertToasts })} label={t.settings.showAlertToasts} />
        </Row>
      </Card>

      <SectionHeader title={t.credits.title} />
      <CreditsCard />

      <Txt variant="caption" tone="muted" align="center" style={styles.version}>
        {`${t.appName} · ${t.settings.version(Constants.expoConfig?.version ?? '1.0.0')}`}
      </Txt>
    </Screen>
  );
}

const styles = StyleSheet.create({
  card: { paddingHorizontal: spacing.lg, paddingVertical: spacing.xs },
  dataButtons: { gap: spacing.sm },
  version: { paddingVertical: spacing.xl },
});
