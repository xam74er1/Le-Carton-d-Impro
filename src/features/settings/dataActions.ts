import { BACKUP_APP_ID, BACKUP_VERSION, mergeById, parseBackup, type Backup } from '@/domain/backup';
import { t } from '@/i18n/fr';
import { pickJson, shareJson } from '@/services/exportImport';
import { useLibraryStore } from '@/stores/libraryStore';
import { useMatchStore } from '@/stores/matchStore';
import { useRulesStore } from '@/stores/rulesStore';
import { useSettingsStore } from '@/stores/settingsStore';
import { useTeamsStore } from '@/stores/teamsStore';
import { choose, toast } from '@/ui/feedback';

export function buildBackup(): Backup {
  const library = useLibraryStore.getState();
  const rules = useRulesStore.getState();
  return {
    app: BACKUP_APP_ID,
    version: BACKUP_VERSION,
    exportedAt: Date.now(),
    categories: library.categories,
    families: library.families,
    themes: library.themes,
    rules: rules.rules,
    gestures: rules.gestures,
  };
}

export async function exportData(): Promise<void> {
  const date = new Date().toISOString().slice(0, 10);
  try {
    await shareJson(`carton-impro-${date}.json`, JSON.stringify(buildBackup(), null, 2));
    toast(t.settings.exportDone);
  } catch (err) {
    console.warn('Export failed', err);
  }
}

export async function importData(): Promise<void> {
  let json: string | null;
  try {
    json = await pickJson();
  } catch (err) {
    console.warn('Import failed', err);
    toast(t.settings.importError);
    return;
  }
  if (!json) return;
  const backup = parseBackup(json);
  if (!backup) {
    toast(t.settings.importError);
    return;
  }
  const mode = await choose(t.settings.importMode, [
    { value: 'merge', label: t.settings.importMerge, tone: 'primary' },
    { value: 'replace', label: t.settings.importReplace, tone: 'danger' },
    { value: 'cancel', label: t.common.cancel },
  ]);
  if (mode !== 'merge' && mode !== 'replace') return;

  useLibraryStore.getState().importData(backup, mode);
  const rules = useRulesStore.getState();
  if (mode === 'replace') {
    rules.replaceAll({ rules: backup.rules, gestures: backup.gestures });
  } else {
    rules.replaceAll({ rules: mergeById(rules.rules, backup.rules), gestures: mergeById(rules.gestures, backup.gestures) });
  }
  toast(t.settings.importDone(backup.themes.length));
}

export function resetAllData(): void {
  useMatchStore.setState({ matches: [] });
  useLibraryStore.getState().reset();
  useRulesStore.getState().reset();
  useTeamsStore.getState().reset();
  useSettingsStore.getState().reset();
  toast(t.settings.resetDone);
}
