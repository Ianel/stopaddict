import DateTimePicker, { DateTimePickerAndroid } from '@react-native-community/datetimepicker';
import { useState } from 'react';
import { Platform, Pressable, View } from 'react-native';

import { formatDateTime } from '@/lib/format';
import { C } from '@/theme';
import { styles, Txt } from './ui';

/** Sélecteur date + heure (iOS : compact ; Android : deux boîtes de dialogue). */
export function DateTimeField({
  label,
  help,
  value,
  onChange,
}: {
  label: string;
  help?: string;
  value: number;
  onChange: (ms: number) => void;
}) {
  const [max] = useState(() => new Date());

  if (Platform.OS === 'ios') {
    return (
      <View style={{ gap: 6 }}>
        <Txt variant="label" color={C.textSoft}>{label}</Txt>
        <DateTimePicker
          value={new Date(value)}
          mode="datetime"
          display="compact"
          themeVariant="light"
          accentColor={C.primary}
          maximumDate={max}
          onChange={(_, d) => d && onChange(d.getTime())}
          style={{ alignSelf: 'flex-start' }}
        />
        {help ? <Txt variant="caption" color={C.muted}>{help}</Txt> : null}
      </View>
    );
  }

  const openAndroid = () => {
    DateTimePickerAndroid.open({
      value: new Date(value),
      mode: 'date',
      maximumDate: max,
      onChange: (e, date) => {
        if (e.type !== 'set' || !date) return;
        DateTimePickerAndroid.open({
          value: date,
          mode: 'time',
          is24Hour: true,
          onChange: (e2, time) => {
            if (e2.type !== 'set' || !time) return;
            const d = new Date(date);
            d.setHours(time.getHours(), time.getMinutes(), 0, 0);
            onChange(d.getTime());
          },
        });
      },
    });
  };

  return (
    <View style={{ gap: 6 }}>
      <Txt variant="label" color={C.textSoft}>{label}</Txt>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${label} : ${formatDateTime(value)}`}
        onPress={openAndroid}
        style={[styles.input, { justifyContent: 'center' }]}>
        <Txt variant="body" color={C.text} style={{ fontSize: 16 }}>{formatDateTime(value)}</Txt>
      </Pressable>
      {help ? <Txt variant="caption" color={C.muted}>{help}</Txt> : null}
    </View>
  );
}
