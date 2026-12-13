import { useSQLiteContext } from 'expo-sqlite';
import { useState } from 'react';

import { Button, Card, Field, IconBadge, IconButton, Screen, Txt } from '@/components/ui';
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
      <Card style={{ gap: 14 }}>
        <Field label={t('reasons.title')} placeholder={t('reasons.placeholder')} value={text} onChangeText={setText} onSubmitEditing={add} />
        <Button title={t('common.add')} icon="plus" onPress={add} disabled={!text.trim()} />
      </Card>
      {reasons.length === 0 ? (
        <Txt color={C.muted}>{t('reasons.empty')}</Txt>
      ) : (
        reasons.map((r) => (
          <Card key={r.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 14 }}>
            <IconBadge icon="heart" color={C.sos} size={36} />
            <Txt variant="bodyMed" color={C.text} style={{ flex: 1 }}>
              {r.text}
            </Txt>
            <IconButton icon="trash" label={t('common.delete')} color={C.muted} bg="transparent" onPress={() => deleteReason(db, r.id)} />
          </Card>
        ))
      )}
    </Screen>
  );
}
