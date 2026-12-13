import { router } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useEffect, useState } from 'react';
import { Pressable, View } from 'react-native';

import { Icon } from '@/components/Icon';
import { Button, Card, Field, IconBadge, Screen, Section, Txt } from '@/components/ui';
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
      <Card style={{ gap: 16 }}>
        <Field label={t('settings.displayName')} value={form.displayName} onChangeText={set('displayName')} />
        <Field label={t('settings.currency')} value={form.currency} onChangeText={set('currency')} />
      </Card>

      <Section title={t('settings.contact')}>
        <Card style={{ gap: 16 }}>
          <Field label={t('settings.contactName')} value={form.contactName} onChangeText={set('contactName')} />
          <Field
            label={t('settings.contactPhone')}
            value={form.contactPhone}
            onChangeText={set('contactPhone')}
            keyboardType="phone-pad"
          />
        </Card>
      </Section>

      <Button
        title={t('common.save')}
        icon="check"
        onPress={async () => {
          await saveSettings(db, form);
          setSaved(true);
        }}
      />
      {saved && (
        <Txt variant="bodyMed" color={C.primary} style={{ textAlign: 'center' }}>
          {t('settings.saved')}
        </Txt>
      )}

      <Pressable accessibilityRole="button" onPress={() => router.push('/reasons')}>
        <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
          <IconBadge icon="heart" color={C.sos} />
          <Txt variant="bodyMed" color={C.text} style={{ flex: 1 }}>
            {t('settings.reasons')}
          </Txt>
          <Icon name="chevron" color={C.muted} />
        </Card>
      </Pressable>

      <View style={{ flexDirection: 'row', gap: 10, alignItems: 'flex-start', paddingHorizontal: 4 }}>
        <Icon name="check" size={16} color={C.primary} />
        <Txt variant="caption" color={C.muted} style={{ flex: 1 }}>
          {t('settings.privacy')}
        </Txt>
      </View>
    </Screen>
  );
}
