import { Alert, Platform } from 'react-native';

import { t } from '@/i18n';

/** Confirmation destructive, compatible web (Alert.alert ne fait rien sur le web). */
export function confirmDestructive(title: string, message: string, onConfirm: () => void, actionLabel = t('common.delete')) {
  if (Platform.OS === 'web') {
    if (globalThis.confirm?.(`${title}\n\n${message}`)) onConfirm();
    return;
  }
  Alert.alert(title, message, [
    { text: t('common.cancel'), style: 'cancel' },
    { text: actionLabel, style: 'destructive', onPress: onConfirm },
  ]);
}

export function notify(message: string) {
  if (Platform.OS === 'web') globalThis.alert?.(message);
  else Alert.alert(message);
}
