import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';
import { Text, View } from 'react-native';

import { Body, Button, Card, Field, IconButton, Screen } from '@/components/ui';
import { addReason, deleteReason } from '@/db/repo';
import { useReasons } from '@/hooks';
import { t } from '@/i18n';
import { C } from '@/theme';

export default function ReasonsScreen() {
  const db = useSQLiteContext();
  const reasons = useReasons();
  const [text, setText] = useState('');

  const add = async () => {
    await addReason(db, text);
    setText('');
  };

  return (
    <Screen edges={['bottom']}>
      <Field label={t('reasons.title')} placeholder={t('reasons.placeholder')} value={text} onChangeText={setText} onSubmitEditing={add} />
      <Button title={t('common.add')} icon="plus" onPress={add} disabled={!text.trim()} />
      {reasons.length === 0 ? (
        <Body>{t('reasons.empty')}</Body>
      ) : (
        reasons.map((r) => (
          <Card key={r.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
            <View style={{ flex: 1 }}>
              <Text style={{ fontSize: 15, color: C.text }}>{r.text}</Text>
            </View>
            <IconButton icon="trash" label={t('common.delete')} color={C.muted} onPress={() => deleteReason(db, r.id)} />
          </Card>
        ))
      )}
    </Screen>
  );
}
