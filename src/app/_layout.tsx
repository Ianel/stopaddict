import { Inter_400Regular } from '@expo-google-fonts/inter/400Regular';
import { Inter_500Medium } from '@expo-google-fonts/inter/500Medium';
import { Inter_600SemiBold } from '@expo-google-fonts/inter/600SemiBold';
import { SpaceGrotesk_500Medium } from '@expo-google-fonts/space-grotesk/500Medium';
import { SpaceGrotesk_700Bold } from '@expo-google-fonts/space-grotesk/700Bold';
import { useFonts } from 'expo-font';
import { DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import { SQLiteProvider } from 'expo-sqlite';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { Suspense, useState } from 'react';
import { ActivityIndicator, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { AnimatedSplash } from '@/components/AnimatedSplash';
import { DATABASE_NAME, migrate } from '@/db/schema';
import { t } from '@/i18n';
import { C, F } from '@/theme';

// Le splash natif (fond crème uni) reste affiché jusqu'à ce que le splash animé prenne le relais.
SplashScreen.preventAutoHideAsync().catch(() => {});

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
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    SpaceGrotesk_500Medium,
    SpaceGrotesk_700Bold,
  });

  // En cas d'échec de chargement des polices, on continue avec la police système.
  const fontsReady = fontsLoaded || !!fontError;
  const [splashDone, setSplashDone] = useState(false);

  return (
    <SafeAreaProvider>
      <View style={{ flex: 1, backgroundColor: C.bg }}>
        {fontsReady && <App />}
        {!splashDone && <AnimatedSplash ready={fontsReady} onDone={() => setSplashDone(true)} />}
      </View>
    </SafeAreaProvider>
  );
}

function App() {
  return (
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
  );
}
