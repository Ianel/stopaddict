import * as Haptics from 'expo-haptics';
import { router, useLocalSearchParams } from 'expo-router';
import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';
import { Platform, View } from 'react-native';

import { Button, Card, Field, IconBadge, Screen, Txt } from '@/components/ui';
import { useQuery } from '@/db/events';
import { getAddiction, listStreaks, relapse } from '@/db/repo';
import { t } from '@/i18n';
import { formatDuration } from '@/lib/format';
import { streakStats } from '@/lib/time';
import { C, accent, alpha } from '@/theme';

export default function RelapseScreen() {
  const db = useSQLiteContext();
  const id = Number(useLocalSearchParams<{ id: string }>().id);
  const addiction = useQuery((d) => getAddiction(d, id), [id]).data;
  const [note, setNote] = useState('');
  const [result, setResult] = useState<{ held: number; record: number }>();
  const color = addiction ? accent(addiction.color) : C.primary;

  const confirm = async () => {
    const held = await relapse(db, id, note);
    const record = streakStats(await listStreaks(db, id), Date.now()).recordMs;
    if (Platform.OS !== 'web') Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
    setResult({ held, record });
  };

  if (result) {
    return (
      <Screen edges={['bottom']} glow={[alpha(color, 0.22), alpha(C.bg, 0)]}>
        <View style={{ alignItems: 'center', gap: 16, marginTop: 40 }}>
          <IconBadge icon="heart" color={color} size={96} />
          <Txt variant="overline" color={color}>
            {addiction?.name}
          </Txt>
          <Txt variant="title" style={{ textAlign: 'center' }}>
            {t('relapse.afterTitle')}
          </Txt>
          <Txt variant="bodyMed" color={C.text} style={{ textAlign: 'center', fontSize: 17, lineHeight: 25 }}>
            {t('relapse.afterText', { duration: formatDuration(result.held) })}
          </Txt>
          <Card style={{ alignSelf: 'stretch', alignItems: 'center' }}>
            <Txt variant="label" color={C.relapse}>
              {t('relapse.afterRecord', { record: formatDuration(result.record) })}
            </Txt>
          </Card>
        </View>
        <Button title={t('relapse.afterCta')} onPress={() => router.back()} />
      </Screen>
    );
  }

  return (
    <Screen edges={['bottom']}>
      <View style={{ gap: 10 }}>
        <IconBadge icon="heart" color={C.relapse} size={56} />
        <Txt variant="title">{t('relapse.title')}</Txt>
        <Txt>{t('relapse.intro')}</Txt>
        {addiction && (
          <Txt variant="overline" color={color}>
            {addiction.name}
          </Txt>
        )}
      </View>
      <Field
        label={t('relapse.noteLabel')}
        placeholder={t('relapse.notePlaceholder')}
        value={note}
        onChangeText={setNote}
        multiline
        style={{ minHeight: 100, paddingTop: 14, textAlignVertical: 'top' }}
      />
      <Button title={t('relapse.confirm')} icon="refresh" onPress={confirm} />
      <Button title={t('common.cancel')} variant="ghost" onPress={() => router.back()} />
    </Screen>
  );
}
