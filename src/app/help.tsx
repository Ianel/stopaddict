import { Linking, Pressable, Text, View } from 'react-native';

import { Icon } from '@/components/Icon';
import { Body, Card, Label, Screen } from '@/components/ui';
import { t } from '@/i18n';
import { helplinesForDevice } from '@/lib/helplines';
import { C } from '@/theme';

export default function HelpScreen() {
  const { country, lines } = helplinesForDevice();
  return (
    <Screen edges={['bottom']}>
      <Body>{t('help.intro')}</Body>
      {country === 'MG' && <Body style={{ fontWeight: '600' }}>{t('help.madagascarNote')}</Body>}
      {lines.map((l) => (
        <Card key={l.name} style={{ gap: 8 }}>
          <Text style={{ fontSize: 16, fontWeight: '700', color: C.text }}>{l.name}</Text>
          <Label>{l.description}</Label>
          <View style={{ flexDirection: 'row', gap: 16 }}>
            {l.phone && (
              <Pressable
                accessibilityRole="button"
                onPress={() => Linking.openURL(`tel:${l.phone}`)}
                style={{ flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 44 }}>
                <Icon name="phone" size={18} color={C.primary} />
                <Text style={{ color: C.primary, fontWeight: '600' }}>{l.phone}</Text>
              </Pressable>
            )}
            {l.url && (
              <Pressable accessibilityRole="link" onPress={() => Linking.openURL(l.url!)} style={{ minHeight: 44, justifyContent: 'center' }}>
                <Text style={{ color: C.primary, textDecorationLine: 'underline' }}>{l.url.replace('https://', '')}</Text>
              </Pressable>
            )}
          </View>
        </Card>
      ))}
      <Body style={{ fontWeight: '600', color: C.sos }}>{t('help.emergency')}</Body>
    </Screen>
  );
}
