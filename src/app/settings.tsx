import { router } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { Pressable, Text } from 'react-native';

import { Icon } from '@/components/Icon';
import { Body, Button, Card, Field, Screen, Section } from '@/components/ui';
import { getSettings, saveSettings } from '@/db/repo';
import { DEFAULT_SETTINGS } from '@/hooks';
import { t } from '@/i18n';
import { C } from '@/theme';

export default function SettingsScreen() {
  const db = useSQLiteContext();
  const [form, setForm] = useState(DEFAULT_SETTINGS);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    getSettings(db, DEFAULT_SETTINGS).then(setForm);
  }, [db]);

  const set = (k: keyof typeof form) => (v: string) => {
    setForm((f) => ({ ...f, [k]: v }));
    setSaved(false);
  };

  return (
    <Screen edges={['bottom']}>
      <Field label={t('settings.displayName')} value={form.displayName} onChangeText={set('displayName')} />
      <Section title={t('settings.contact')}>
        <Field label={t('settings.contactName')} value={form.contactName} onChangeText={set('contactName')} />
        <Field label={t('settings.contactPhone')} value={form.contactPhone} onChangeText={set('contactPhone')} keyboardType="phone-pad" />
      </Section>
      <Field label={t('settings.currency')} value={form.currency} onChangeText={set('currency')} />
      <Button
        title={t('common.save')}
        onPress={async () => {
          await saveSettings(db, form);
          setSaved(true);
        }}
      />
      {saved && <Body style={{ color: C.primary }}>{t('settings.saved')}</Body>}

      <Pressable accessibilityRole="button" onPress={() => router.push('/reasons')}>
        <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
          <Icon name="heart" color={C.primary} />
          <Text style={{ flex: 1, fontSize: 15, color: C.text, fontWeight: '600' }}>{t('settings.reasons')}</Text>
          <Icon name="chevron" color={C.muted} />
        </Card>
      </Pressable>
      <Body style={{ fontSize: 13 }}>{t('settings.privacy')}</Body>
    </Screen>
  );
}
