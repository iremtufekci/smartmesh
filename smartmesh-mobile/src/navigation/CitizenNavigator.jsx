import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import CitizenTabBar from '../components/citizen/CitizenTabBar';
import CitizenDashboardScreen from '../screens/citizen/CitizenDashboardScreen';
import CitizenSettingsScreen from '../screens/citizen/CitizenSettingsScreen';
import CitizenReportDetailScreen from '../screens/citizen/CitizenReportDetailScreen';
import CitizenReportFormScreen from '../screens/citizen/CitizenReportFormScreen';
import CitizenReportTrackingScreen from '../screens/citizen/CitizenReportTrackingScreen';
import CitizenRequestsScreen from '../screens/citizen/CitizenRequestsScreen';
import NotificationsScreen from '../screens/common/NotificationsScreen';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

function CitizenTabs() {
  return (
    <Tab.Navigator
      tabBar={(props) => <CitizenTabBar {...props} />}
      screenOptions={{ headerShown: false }}
    >
      <Tab.Screen name="CitizenHome" component={CitizenDashboardScreen} />
      <Tab.Screen name="CitizenRequests" component={CitizenRequestsScreen} />
      <Tab.Screen name="CitizenReport" component={CitizenReportFormScreen} />
      <Tab.Screen name="CitizenTracking" component={CitizenReportTrackingScreen} />
      <Tab.Screen name="CitizenSettings" component={CitizenSettingsScreen} />
    </Tab.Navigator>
  );
}

export default function CitizenNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="CitizenMain" component={CitizenTabs} />
      <Stack.Screen name="CitizenReportDetail" component={CitizenReportDetailScreen} />
      <Stack.Screen name="Notifications" component={NotificationsScreen} />
    </Stack.Navigator>
  );
}
