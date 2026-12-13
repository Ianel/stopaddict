import { createElement } from 'react';
import { View } from 'react-native';

import { C, F } from '@/theme';
import { Txt } from './ui';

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
      <Txt variant="label" color={C.textSoft}>{label}</Txt>
      {createElement('input', {
        type: 'datetime-local',
        'aria-label': label,
        value: toLocalInput(value),
        onChange: (e: { target: { value: string } }) => {
          const ms = new Date(e.target.value).getTime();
          if (!Number.isNaN(ms)) onChange(ms);
        },
        style: { minHeight: 52, fontSize: 16, padding: '0 14px', borderRadius: 14, border: `1px solid ${C.border}`, background: C.surface, color: C.text, colorScheme: 'light', fontFamily: F.body },
      })}
      {help ? <Txt variant="caption" color={C.muted}>{help}</Txt> : null}
    </View>
  );
}
