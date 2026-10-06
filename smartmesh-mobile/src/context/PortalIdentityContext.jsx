import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import * as superAdminService from '../services/superAdminService';
import { resolveMediaUrl } from '../utils/media';

const PortalIdentityContext = createContext(null);

export function PortalIdentityProvider({ children }) {
  const [logoUrl, setLogoUrl] = useState(null);
  const [appTitle, setAppTitle] = useState('SmartMesh');
  const [themeColors, setThemeColors] = useState(['#1e3a8a', '#2563eb', '#0f172a']);
  const [loading, setLoading] = useState(true);

  const refreshPortalIdentity = useCallback(async () => {
    try {
      const data = await superAdminService.getPortalSettings();
      setLogoUrl(data?.logoUrl || null);
      setAppTitle(data?.appTitle || 'SmartMesh');
      setThemeColors(data?.themeColors || ['#1e3a8a', '#2563eb', '#0f172a']);
    } catch (error) {
      console.warn('Portal kimliği yüklenemedi:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshPortalIdentity();
  }, [refreshPortalIdentity]);

  const logoUri = useMemo(() => resolveMediaUrl(logoUrl), [logoUrl]);

  const value = useMemo(
    () => ({
      logoUrl,
      logoUri,
      appTitle,
      themeColors,
      loading,
      refreshPortalIdentity,
      setPortalIdentity: ({ logoUrl: nextLogoUrl, appTitle: nextTitle, themeColors: nextColors }) => {
        if (nextLogoUrl !== undefined) setLogoUrl(nextLogoUrl);
        if (nextTitle !== undefined) setAppTitle(nextTitle);
        if (nextColors !== undefined) setThemeColors(nextColors);
      },
    }),
    [logoUrl, logoUri, appTitle, themeColors, loading, refreshPortalIdentity],
  );

  return <PortalIdentityContext.Provider value={value}>{children}</PortalIdentityContext.Provider>;
}

export function usePortalIdentity() {
  const context = useContext(PortalIdentityContext);
  if (!context) {
    throw new Error('usePortalIdentity yalnızca PortalIdentityProvider içinde kullanılabilir.');
  }
  return context;
}
