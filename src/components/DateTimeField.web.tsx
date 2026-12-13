import { createElement } from 'react';
import { Text, View } from 'react-native';

import { styles } from './ui';

const pad = (n: number) => String(n).padStart(2, '0');

function toLocalInput(ms: number) {
  const d = new Date(ms);
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

/** Version web : champ natif <input type="datetime-local">. */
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
  return (
    <View style={{ gap: 6 }}>
      <Text style={styles.fieldLabel}>{label}</Text>
      {createElement('input', {
        type: 'datetime-local',
        'aria-label': label,
        value: toLocalInput(value),
        onChange: (e: { target: { value: string } }) => {
          const ms = new Date(e.target.value).getTime();
          if (!Number.isNaN(ms)) onChange(ms);
        },
        style: { minHeight: 48, fontSize: 16, padding: '0 12px', borderRadius: 10, border: '1px solid #D9D3C7' },
      })}
      {help ? <Text style={styles.help}>{help}</Text> : null}
    </View>
  );
}
