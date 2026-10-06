import { Platform } from 'react-native';

import Constants from 'expo-constants';



const ANDROID_EMULATOR_ORIGIN = 'http://10.0.2.2:3000';

const IOS_SIMULATOR_ORIGIN = 'http://localhost:3000';



const normalizeApiBaseUrl = (value) => {

  const trimmed = String(value || '').trim().replace(/\/$/, '');

  if (!trimmed) return null;

  return trimmed.endsWith('/api') ? trimmed : `${trimmed}/api`;

};



function readFlag(value) {

  const normalized = String(value ?? '').trim().toLowerCase();

  return normalized === 'true' || normalized === '1' || normalized === 'yes';

}



function isLikelyAndroidEmulator() {

  if (Platform.OS !== 'android') return false;

  if (!Constants.isDevice) return true;



  const model = String(Constants.platform?.android?.model || '').toLowerCase();

  const deviceName = String(Constants.deviceName || '').toLowerCase();



  return (

    model.includes('sdk') ||

    model.includes('emulator') ||

    model.includes('simulator') ||

    model.includes('google_sdk') ||

    deviceName.includes('emulator') ||

    deviceName.includes('simulator')

  );

}



function isAndroidEmulator() {

  if (Platform.OS !== 'android') return false;

  if (readFlag(process.env.EXPO_PUBLIC_ANDROID_EMULATOR)) return true;

  if (readFlag(process.env.EXPO_PUBLIC_ANDROID_PHYSICAL_DEVICE)) return false;

  return isLikelyAndroidEmulator();

}



function isIosSimulator() {

  return Platform.OS === 'ios' && !Constants.isDevice;

}



function resolveApiBaseUrl() {

  const fromEnv = normalizeApiBaseUrl(process.env.EXPO_PUBLIC_API_URL);

  const lanFallback = normalizeApiBaseUrl(process.env.EXPO_PUBLIC_API_URL_LAN);



  if (isAndroidEmulator()) {

    return fromEnv || lanFallback || `${ANDROID_EMULATOR_ORIGIN}/api`;

  }



  if (isIosSimulator()) {

    return fromEnv || `${IOS_SIMULATOR_ORIGIN}/api`;

  }



  if (!fromEnv) {

    if (Platform.OS === 'android') {

      return lanFallback || `${ANDROID_EMULATOR_ORIGIN}/api`;

    }

    return `${IOS_SIMULATOR_ORIGIN}/api`;

  }



  return fromEnv;

}



export const API_BASE_URL = resolveApiBaseUrl();

export const API_ORIGIN = API_BASE_URL.replace(/\/api$/, '') || API_BASE_URL;

export const IS_ANDROID_EMULATOR = isAndroidEmulator();



export function getApiEnvironmentLabel() {

  if (isAndroidEmulator()) return 'Android emülatör';

  if (isIosSimulator()) return 'iOS simülatör';

  if (Constants.isDevice) return 'Fiziksel cihaz';

  return Platform.OS;

}



if (__DEV__) {

  console.log('[SmartMesh API]', API_BASE_URL, `(${getApiEnvironmentLabel()})`);

}

