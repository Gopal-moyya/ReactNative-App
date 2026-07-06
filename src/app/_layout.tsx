import { DarkTheme, DefaultTheme, Stack, ThemeProvider } from 'expo-router';
import { useColorScheme } from 'react-native';

import { AnimatedSplashOverlay } from '@/components/animated-icon';
import { AuthProvider } from '@/context/auth-context';

export default function RootLayout() {
  const colorScheme = useColorScheme();
  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <AuthProvider>
        <AnimatedSplashOverlay />
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: '#FFFFFF' } }}>
          <Stack.Screen name="index" />
          <Stack.Screen name="login" />
          <Stack.Screen
            name="company"
            options={{
              headerShown: true,
              title: 'Verify Employment',
              headerStyle: { backgroundColor: '#208AEF' },
              headerTintColor: '#fff',
              headerTitleStyle: { fontWeight: '600' },
            }}
          />
          <Stack.Screen
            name="loan-application"
            options={{ headerShown: false, gestureEnabled: false }}
          />
          <Stack.Screen
            name="success"
            options={{ headerShown: false, gestureEnabled: false }}
          />
          <Stack.Screen name="explore" options={{ headerShown: true, title: 'Explore' }} />
        </Stack>
      </AuthProvider>
    </ThemeProvider>
  );
}
