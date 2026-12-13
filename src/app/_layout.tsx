import { Nunito_400Regular } from '@expo-google-fonts/nunito/400Regular';
import { Nunito_600SemiBold } from '@expo-google-fonts/nunito/600SemiBold';
import { Nunito_700Bold } from '@expo-google-fonts/nunito/700Bold';
import { Nunito_800ExtraBold } from '@expo-google-fonts/nunito/800ExtraBold';
import { useFonts } from 'expo-font';
import { DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import { SQLiteProvider } from 'expo-sqlite';
import { StatusBar } from 'expo-status-bar';
import { Suspense } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { DATABASE_NAME, migrate } from '@/db/schema';
import { t } from '@/i18n';
import { C, F } from '@/theme';

const NAV_THEME = {
  ...DefaultTheme,
  colors: { ...DefaultTheme.colors, background: C.bg, card: C.bg, primary: C.primary, text: C.text, border: C.border },
};

function Loading() {
  return (
    <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', backgroundColor: C.bg }}>
      <ActivityIndicator color={C.primary} />
    </View>
  );
}

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    Nunito_400Regular,
    Nunito_600SemiBold,
    Nunito_700Bold,
    Nunito_800ExtraBold,
  });

  // En cas d'échec de chargement des polices, on continue avec la police système.
  if (!fontsLoaded && !fontError) return <Loading />;

  return (
    <SafeAreaProvider>
      <ThemeProvider value={NAV_THEME}>
        <StatusBar style="dark" />
        <Suspense fallback={<Loading />}>
          <SQLiteProvider databaseName={DATABASE_NAME} onInit={migrate} useSuspense>
            <Stack
              screenOptions={{
                headerTintColor: C.primary,
                headerStyle: { backgroundColor: C.bg },
                headerTitleStyle: { color: C.text, fontFamily: F.display },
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
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
