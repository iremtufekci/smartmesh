import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import SuperAdminTabBar from '../components/superadmin/SuperAdminTabBar';
import SuperAdminDashboardScreen from '../screens/superadmin/SuperAdminDashboardScreen';
import SuperAdminLogsScreen from '../screens/superadmin/SuperAdminLogsScreen';
import SuperAdminSettingsScreen from '../screens/superadmin/SuperAdminSettingsScreen';
import SuperAdminSystemScreen from '../screens/superadmin/SuperAdminSystemScreen';
import SuperAdminUserDetailScreen from '../screens/superadmin/SuperAdminUserDetailScreen';
import SuperAdminUsersScreen from '../screens/superadmin/SuperAdminUsersScreen';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

function SuperAdminTabs() {
  return (
    <Tab.Navigator
      tabBar={(props) => <SuperAdminTabBar {...props} />}
      screenOptions={{ headerShown: false }}
      initialRouteName="SuperAdminHome"
    >
      <Tab.Screen name="SuperAdminHome" component={SuperAdminDashboardScreen} />
      <Tab.Screen name="SuperAdminUsers" component={SuperAdminUsersScreen} />
      <Tab.Screen name="SuperAdminSystem" component={SuperAdminSystemScreen} />
      <Tab.Screen name="SuperAdminLogs" component={SuperAdminLogsScreen} />
      <Tab.Screen name="SuperAdminSettings" component={SuperAdminSettingsScreen} />
    </Tab.Navigator>
  );
}

export default function SuperAdminNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="SuperAdminMain" component={SuperAdminTabs} />
      <Stack.Screen name="SuperAdminUserDetail" component={SuperAdminUserDetailScreen} />
    </Stack.Navigator>
  );
}
