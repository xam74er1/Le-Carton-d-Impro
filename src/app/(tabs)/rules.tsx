import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeIn } from 'react-native-reanimated';

import type { Rule } from '@/domain/types';
import { RuleEditSheet } from '@/features/rules/RuleEditSheet';
import { SignCard, signGridStyle } from '@/features/rules/SignCard';
import { refereeSigns } from '@/features/rules/signs';
import { t } from '@/i18n/fr';
import { useRulesStore } from '@/stores/rulesStore';
import { Button } from '@/ui/Button';
import { Card } from '@/ui/Card';
import { Screen } from '@/ui/Screen';
import { SectionHeader } from '@/ui/Section';
import { SegmentedTabs } from '@/ui/SegmentedTabs';
import { TopBar } from '@/ui/TopBar';
import { Txt } from '@/ui/Txt';
import { spacing } from '@/ui/tokens';

type Tab = 'rules' | 'signs';

export default function RulesScreen() {
  const rules = useRulesStore((s) => s.rules);
  const [tab, setTab] = useState<Tab>('signs');
  const [editingRule, setEditingRule] = useState<Rule | null>(null);
  const [ruleSheet, setRuleSheet] = useState(false);

  return (
    <Screen bottomInset={false} header={<TopBar title={t.rules.title} onBack={null} />}>
      <SegmentedTabs
        options={[
          { value: 'signs', label: t.rules.tabSigns },
          { value: 'rules', label: t.rules.tabRules },
        ]}
        value={tab}
        onChange={setTab}
      />

      {tab === 'rules' ? (
        <Animated.View entering={FadeIn} style={styles.section}>
          <SectionHeader title={t.rules.rulesHeading} />
          <Txt variant="caption" tone="muted">
            {t.rules.tapToEdit}
          </Txt>
          {rules.map((rule) => (
            <Card
              key={rule.id}
              style={styles.ruleCard}
              accessibilityLabel={rule.title}
              onPress={() => {
                setEditingRule(rule);
                setRuleSheet(true);
              }}>
              <Txt variant="label">{rule.title}</Txt>
              <Txt variant="small" tone="secondary">
                {rule.body}
              </Txt>
            </Card>
          ))}
          <Button
            label={t.rules.addRule}
            variant="ghost"
            size="small"
            onPress={() => {
              setEditingRule(null);
              setRuleSheet(true);
            }}
          />
        </Animated.View>
      ) : (
        <Animated.View entering={FadeIn} style={styles.section}>
          <SectionHeader title={t.rules.signsHeading} />
          <Txt variant="caption" tone="muted">
            {t.rules.signsHint}
          </Txt>
          <View style={signGridStyle}>
            {refereeSigns.map((sign) => (
              <SignCard key={sign.id} sign={sign} />
            ))}
          </View>
          <Txt variant="caption" tone="muted" align="center">
            {t.rules.signsCredit}
          </Txt>
        </Animated.View>
      )}
      <View style={{ height: spacing.xl }} />

      <RuleEditSheet visible={ruleSheet} rule={editingRule} onClose={() => setRuleSheet(false)} />
    </Screen>
  );
}

const styles = StyleSheet.create({
  section: { gap: spacing.md },
  ruleCard: { padding: spacing.lg, gap: spacing.xs },
});
