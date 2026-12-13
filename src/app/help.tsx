import { Linking, Pressable, View } from 'react-native';

import { Icon } from '@/components/Icon';
import { Card, IconBadge, Screen, Txt } from '@/components/ui';
import { t } from '@/i18n';
import { helplinesForDevice } from '@/lib/helplines';
import { C, alpha, radius } from '@/theme';

export default function HelpScreen() {
  const { country, lines } = helplinesForDevice();
  return (
    <Screen edges={['bottom']}>
      <Txt>{t('help.intro')}</Txt>
      {country === 'MG' && (
        <Card tint={C.relapse}>
          <Txt variant="bodyMed" color={C.text}>
            {t('help.madagascarNote')}
          </Txt>
        </Card>
      )}
      {lines.map((l) => (
        <Card key={l.name} style={{ gap: 12 }}>
          <View style={{ flexDirection: 'row', gap: 14, alignItems: 'center' }}>
            <IconBadge icon="phone" color={C.primary} />
            <View style={{ flex: 1 }}>
              <Txt variant="h3">{l.name}</Txt>
              <Txt variant="caption" color={C.muted}>
                {l.description}
              </Txt>
            </View>
          </View>
          <View style={{ flexDirection: 'row', gap: 10, flexWrap: 'wrap' }}>
            {l.phone && (
              <Pressable
                accessibilityRole="button"
                onPress={() => Linking.openURL(`tel:${l.phone}`)}
                style={{
                  flexDirection: 'row',
                  alignItems: 'center',
                  gap: 8,
                  minHeight: 44,
                  paddingHorizontal: 16,
                  borderRadius: radius.pill,
                  backgroundColor: alpha(C.primary, 0.14),
                }}>
                <Icon name="phone" size={16} color={C.primary} />
                <Txt variant="label" color={C.primary}>
                  {l.phone}
                </Txt>
              </Pressable>
            )}
            {l.url && (
              <Pressable
                accessibilityRole="link"
                onPress={() => Linking.openURL(l.url!)}
                style={{ minHeight: 44, justifyContent: 'center', paddingHorizontal: 6 }}>
                <Txt variant="label" color={C.textSoft} style={{ textDecorationLine: 'underline' }}>
                  {l.url.replace('https://', '')}
                </Txt>
              </Pressable>
            )}
          </View>
        </Card>
      ))}
      <Card tint={C.sos}>
        <Txt variant="bodyMed" color={C.text}>
          {t('help.emergency')}
        </Txt>
      </Card>
    </Screen>
  );
}
