export const ROLES = {
  CITIZEN: 'citizen',
  WORKER: 'worker',
  ADMIN: 'admin',
  SUPER_ADMIN: 'super_admin',
};

export const DASHBOARD_BY_ROLE = {
  [ROLES.CITIZEN]: 'CitizenHome',
  [ROLES.WORKER]: 'PersonnelHome',
  [ROLES.ADMIN]: 'AdminHome',
  [ROLES.SUPER_ADMIN]: 'SuperAdminHome',
};
