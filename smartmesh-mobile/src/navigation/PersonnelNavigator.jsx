import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import PersonnelTabBar from '../components/personnel/PersonnelTabBar';
import PersonnelDashboardScreen from '../screens/personnel/PersonnelDashboardScreen';
import PersonnelSettingsScreen from '../screens/personnel/PersonnelSettingsScreen';
import PersonnelTaskDetailScreen from '../screens/personnel/PersonnelTaskDetailScreen';
import PersonnelTasksScreen from '../screens/personnel/PersonnelTasksScreen';
import NotificationsScreen from '../screens/common/NotificationsScreen';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

function PersonnelTabs() {
  return (
    <Tab.Navigator
      tabBar={(props) => <PersonnelTabBar {...props} />}
      screenOptions={{ headerShown: false }}
    >
      <Tab.Screen name="PersonnelHome" component={PersonnelDashboardScreen} />
      <Tab.Screen name="PersonnelTasks" component={PersonnelTasksScreen} />
      <Tab.Screen name="PersonnelSettings" component={PersonnelSettingsScreen} />
    </Tab.Navigator>
  );
}

export default function PersonnelNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="PersonnelMain" component={PersonnelTabs} />
      <Stack.Screen name="PersonnelTaskDetail" component={PersonnelTaskDetailScreen} />
      <Stack.Screen name="Notifications" component={NotificationsScreen} />
    </Stack.Navigator>
  );
}
