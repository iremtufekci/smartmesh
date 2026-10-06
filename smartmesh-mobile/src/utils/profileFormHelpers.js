export function extractProfileUser(response) {
  return response?.user || response || null;
}

export function buildProfileForm(user, { includePhone = false } = {}) {
  const form = {
    name: user?.name || '',
    email: user?.email || '',
  };

  if (includePhone) {
    form.phone = user?.phone || '';
  }

  return form;
}
