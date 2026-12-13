import * as Haptics from 'expo-haptics';
import { router, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';
import { Platform, View } from 'react-native';

import { Icon } from '@/components/Icon';
import { Body, Button, Field, H1, Screen } from '@/components/ui';
import { useQuery } from '@/db/events';
import { getAddiction, listStreaks, relapse } from '@/db/repo';
import { t } from '@/i18n';
import { formatDuration } from '@/lib/format';
import { streakStats } from '@/lib/time';
import { C } from '@/theme';

export default function RelapseScreen() {
  const db = useSQLiteContext();
  const id = Number(useLocalSearchParams<{ id: string }>().id);
  const addiction = useQuery((d) => getAddiction(d, id), [id]).data;
  const [note, setNote] = useState('');
  const [result, setResult] = useState<{ held: number; record: number }>();

  const confirm = async () => {
    const held = await relapse(db, id, note);
    const record = streakStats(await listStreaks(db, id), Date.now()).recordMs;
    if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    setResult({ held, record });
  };

  if (result) {
    return (
      <Screen edges={['bottom']}>
        <View style={{ alignItems: 'center', gap: 16, marginTop: 24 }}>
          <View style={{ width: 88, height: 88, borderRadius: 44, backgroundColor: C.primarySoft, alignItems: 'center', justifyContent: 'center' }}>
            <Icon name="heart" size={40} color={C.primary} />
          </View>
          <H1 style={{ textAlign: 'center' }}>{t('relapse.afterTitle')}</H1>
          <Body style={{ textAlign: 'center', fontSize: 17 }}>
            {t('relapse.afterText', { duration: formatDuration(result.held) })}
          </Body>
          <Body style={{ textAlign: 'center' }}>{t('relapse.afterRecord', { record: formatDuration(result.record) })}</Body>
        </View>
        <Button title={t('relapse.afterCta')} onPress={() => router.back()} />
      </Screen>
    );
  }

  return (
    <Screen edges={['bottom']}>
      <H1>{t('relapse.title')}</H1>
      <Body>{t('relapse.intro')}</Body>
      {addiction && <Body style={{ fontWeight: '600', color: C.text }}>{addiction.name}</Body>}
      <Field
        label={t('relapse.noteLabel')}
        placeholder={t('relapse.notePlaceholder')}
        value={note}
        onChangeText={setNote}
        multiline
        style={{ minHeight: 90, paddingTop: 12, textAlignVertical: 'top' }}
      />
      <Button title={t('relapse.confirm')} icon="refresh" onPress={confirm} />
      <Button title={t('common.cancel')} variant="ghost" onPress={() => router.back()} />
    </Screen>
  );
}
