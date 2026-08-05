import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import axios from 'axios';
import defaultLogo from '../assets/logo.png';
import { resolveMediaUrl } from '../utils/media';

const PortalIdentityContext = createContext(null);

export function PortalIdentityProvider({ children }) {
    const [logoUrl, setLogoUrl] = useState(null);
    const [appTitle, setAppTitle] = useState('SmartMesh');
    const [themeColors, setThemeColors] = useState(['#1e3a8a', '#2563eb', '#0f172a']);
    const [loading, setLoading] = useState(true);

    const refreshPortalIdentity = useCallback(async () => {
        try {
            const response = await axios.get('http://localhost:3000/api/system/settings/portal');
            setLogoUrl(response.data.logoUrl || null);
            setAppTitle(response.data.appTitle || 'SmartMesh');
            setThemeColors(response.data.themeColors || ['#1e3a8a', '#2563eb', '#0f172a']);
        } catch (error) {
            console.error('Portal kimliği yüklenemedi:', error);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        refreshPortalIdentity();
    }, [refreshPortalIdentity]);

    const logoSrc = useMemo(
        () => resolveMediaUrl(logoUrl) || defaultLogo,
        [logoUrl]
    );

    const value = useMemo(
        () => ({
            logoUrl,
            logoSrc,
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
        [logoUrl, logoSrc, appTitle, themeColors, loading, refreshPortalIdentity]
    );

    return (
        <PortalIdentityContext.Provider value={value}>
            {children}
        </PortalIdentityContext.Provider>
    );
}

export function usePortalIdentity() {
    const context = useContext(PortalIdentityContext);
    if (!context) {
        throw new Error('usePortalIdentity yalnızca PortalIdentityProvider içinde kullanılabilir.');
    }
    return context;
}
