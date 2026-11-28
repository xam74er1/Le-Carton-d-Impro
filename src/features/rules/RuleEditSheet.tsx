import { useState } from 'react';
import { StyleSheet, View } from 'react-native';

import type { Rule } from '@/domain/types';
import { t } from '@/i18n/fr';
import { useRulesStore } from '@/stores/rulesStore';
import { Button } from '@/ui/Button';
import { confirm } from '@/ui/feedback';
import { Sheet } from '@/ui/Sheet';
import { TextField } from '@/ui/TextField';
import { spacing } from '@/ui/tokens';

/** Create (rule = null + visible) or edit a rule. */
interface RuleEditSheetProps {
  visible: boolean;
  rule: Rule | null;
  onClose: () => void;
}

/** Mounted only while open so every opening starts from a fresh form. */
export function RuleEditSheet(props: RuleEditSheetProps) {
  return props.visible ? <RuleEditSheetContent {...props} /> : null;
}

function RuleEditSheetContent({ rule, onClose }: RuleEditSheetProps) {
  const store = useRulesStore();
  const [title, setTitle] = useState(rule?.title ?? '');
  const [body, setBody] = useState(rule?.body ?? '');

  const save = () => {
    if (rule) store.updateRule(rule.id, { title: title.trim(), body: body.trim() });
    else store.addRule(title.trim(), body.trim());
    onClose();
  };

  const remove = async () => {
    if (!rule) return;
    const ok = await confirm(t.rules.deleteRuleConfirm, {
      confirmLabel: t.common.delete,
      cancelLabel: t.common.cancel,
      destructive: true,
    });
    if (ok) {
      store.deleteRule(rule.id);
      onClose();
    }
  };

  return (
    <Sheet
      visible
      onClose={onClose}
      title={rule ? t.common.edit : t.rules.newRuleTitle}
      footer={
        <View style={styles.actions}>
          {rule ? <Button label={t.common.delete} variant="outline" onPress={remove} style={styles.flex} /> : null}
          <Button label={t.common.save} onPress={save} disabled={!title.trim()} style={styles.flex} />
        </View>
      }>
      <TextField value={title} onChangeText={setTitle} placeholder={t.rules.ruleTitlePlaceholder} large />
      <TextField value={body} onChangeText={setBody} placeholder={t.rules.ruleBodyPlaceholder} multiline style={styles.body} />
    </Sheet>
  );
}

const styles = StyleSheet.create({
  actions: { flexDirection: 'row', gap: spacing.md },
  flex: { flex: 1 },
  body: { minHeight: 180 },
});
