import { Tabs } from 'expo-router/js-tabs';
import { Platform, View } from 'react-native';

import { Icon, type IconName } from '@/components/Icon';
import { t } from '@/i18n';
import { C, F, alpha } from '@/theme';

function TabIcon({ name, color, focused }: { name: IconName; color: string; focused: boolean }) {
  return (
    <View
      style={{
        width: 44,
        height: 26,
        borderRadius: 13,
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: focused ? alpha(color, 0.12) : 'transparent',
      }}>
      <Icon name={name} size={20} color={color} />
    </View>
  );
}

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: C.primary,
        tabBarInactiveTintColor: C.muted,
        tabBarLabelStyle: { fontFamily: F.bodySemi, fontSize: 11, ...(Platform.OS === 'android' ? null : { lineHeight: 15 }) },
        tabBarStyle: {
          backgroundColor: C.surface,
          borderTopColor: C.border,
          // Sur téléphone la barre ajoute la zone système ; sur le web on donne un peu d'air.
          ...(Platform.OS === 'web' ? { height: 62, paddingBottom: 8 } : null),
        },
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: t('tabs.home'),
          tabBarIcon: ({ color, focused }) => <TabIcon name="home" color={String(color)} focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="journal"
        options={{
          title: t('tabs.journal'),
          tabBarIcon: ({ color, focused }) => <TabIcon name="book" color={String(color)} focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="stats"
        options={{
          title: t('tabs.stats'),
          tabBarIcon: ({ color, focused }) => <TabIcon name="chart" color={String(color)} focused={focused} />,
        }}
      />
      <Tabs.Screen
        name="sos"
        options={{
          title: t('tabs.sos'),
          tabBarActiveTintColor: C.sos,
          tabBarIcon: ({ color, focused }) => <TabIcon name="alert" color={String(color)} focused={focused} />,
        }}
      />
    </Tabs>
  );
}
