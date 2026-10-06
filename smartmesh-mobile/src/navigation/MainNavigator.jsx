import { ROLES } from '../constants/roles';
import { useAuth } from '../context/AuthContext';
import AdminNavigator from './AdminNavigator';
import CitizenNavigator from './CitizenNavigator';
import PersonnelNavigator from './PersonnelNavigator';
import SuperAdminNavigator from './SuperAdminNavigator';

export default function MainNavigator() {
  const { user } = useAuth();
  const role = user?.role;

  if (role === ROLES.SUPER_ADMIN) {
    return <SuperAdminNavigator />;
  }

  if (role === ROLES.ADMIN) {
    return <AdminNavigator />;
  }

  if (role === ROLES.WORKER) {
    return <PersonnelNavigator />;
  }

  return <CitizenNavigator />;
}
