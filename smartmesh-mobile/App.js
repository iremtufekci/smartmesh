import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider } from './src/context/AuthContext';
import { NotificationProvider } from './src/context/NotificationContext';
import { PortalIdentityProvider } from './src/context/PortalIdentityContext';
import AppNavigator from './src/navigation/AppNavigator';

export default function App() {
  return (
    <SafeAreaProvider>
      <PortalIdentityProvider>
        <AuthProvider>
          <NotificationProvider>
            <AppNavigator />
          </NotificationProvider>
          <StatusBar style="auto" />
        </AuthProvider>
      </PortalIdentityProvider>
    </SafeAreaProvider>
  );
}
