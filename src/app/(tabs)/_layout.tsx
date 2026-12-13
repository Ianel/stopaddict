import { Tabs } from 'expo-router/js-tabs';

import { Icon } from '@/components/Icon';
import { t } from '@/i18n';
import { C } from '@/theme';

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: C.primary,
        tabBarInactiveTintColor: C.muted,
        tabBarStyle: { backgroundColor: C.card, borderTopColor: C.track },
      }}>
      <Tabs.Screen
        name="index"
        options={{ title: t('tabs.home'), tabBarIcon: ({ color }) => <Icon name="home" color={color} /> }}
      />
      <Tabs.Screen
        name="journal"
        options={{ title: t('tabs.journal'), tabBarIcon: ({ color }) => <Icon name="book" color={color} /> }}
      />
      <Tabs.Screen
        name="stats"
        options={{ title: t('tabs.stats'), tabBarIcon: ({ color }) => <Icon name="chart" color={color} /> }}
      />
      <Tabs.Screen
        name="sos"
        options={{
          title: t('tabs.sos'),
          tabBarActiveTintColor: C.sos,
          tabBarIcon: ({ color }) => <Icon name="alert" color={color} />,
        }}
      />
    </Tabs>
  );
}
