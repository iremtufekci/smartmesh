import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import AdminTabBar from '../components/admin/AdminTabBar';
import AdminAssignPersonnelScreen from '../screens/admin/AdminAssignPersonnelScreen';
import AdminDashboardScreen from '../screens/admin/AdminDashboardScreen';
import AdminPersonnelProfileScreen from '../screens/admin/AdminPersonnelProfileScreen';
import AdminPersonnelScreen from '../screens/admin/AdminPersonnelScreen';
import AdminReportsScreen from '../screens/admin/AdminReportsScreen';
import AdminSettingsScreen from '../screens/admin/AdminSettingsScreen';
import CitizenReportDetailScreen from '../screens/citizen/CitizenReportDetailScreen';
import NotificationsScreen from '../screens/common/NotificationsScreen';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

function AdminTabs() {
  return (
    <Tab.Navigator
      tabBar={(props) => <AdminTabBar {...props} />}
      screenOptions={{ headerShown: false }}
    >
      <Tab.Screen name="AdminHome" component={AdminDashboardScreen} />
      <Tab.Screen name="AdminReports" component={AdminReportsScreen} />
      <Tab.Screen name="AdminPersonnel" component={AdminPersonnelScreen} />
      <Tab.Screen name="AdminSettings" component={AdminSettingsScreen} />
    </Tab.Navigator>
  );
}

export default function AdminNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="AdminMain" component={AdminTabs} />
      <Stack.Screen name="AdminAssignPersonnel" component={AdminAssignPersonnelScreen} />
      <Stack.Screen name="AdminPersonnelProfile" component={AdminPersonnelProfileScreen} />
      <Stack.Screen name="AdminIssueDetail" component={CitizenReportDetailScreen} />
      <Stack.Screen name="Notifications" component={NotificationsScreen} />
    </Stack.Navigator>
  );
}
