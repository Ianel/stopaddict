import { Stack } from 'expo-router';
import { SQLiteProvider } from 'expo-sqlite';
import { StatusBar } from 'expo-status-bar';
import { Suspense } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { DATABASE_NAME, migrate } from '@/db/schema';
import { t } from '@/i18n';
import { C } from '@/theme';

function Loading() {
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: C.bg }}>
      <ActivityIndicator color={C.primary} />
    </View>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <StatusBar style="dark" />
      <Suspense fallback={<Loading />}>
        <SQLiteProvider databaseName={DATABASE_NAME} onInit={migrate} useSuspense>
          <Stack
            screenOptions={{
              headerTintColor: C.primary,
              headerStyle: { backgroundColor: C.bg },
              headerTitleStyle: { color: C.text },
              headerShadowVisible: false,
              contentStyle: { backgroundColor: C.bg },
              headerBackTitle: t('common.back'),
            }}>
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
            <Stack.Screen name="addiction/form" options={{ presentation: 'modal' }} />
            <Stack.Screen name="addiction/[id]" options={{ title: '' }} />
            <Stack.Screen name="relapse" options={{ presentation: 'modal', title: '' }} />
            <Stack.Screen name="settings" options={{ title: t('settings.title') }} />
            <Stack.Screen name="reasons" options={{ title: t('reasons.title') }} />
            <Stack.Screen name="help" options={{ title: t('help.title') }} />
          </Stack>
        </SQLiteProvider>
      </Suspense>
    </SafeAreaProvider>
  );
}
