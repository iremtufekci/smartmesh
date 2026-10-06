import { Platform } from 'react-native';

import { API_BASE_URL, IS_ANDROID_EMULATOR } from '../config/api';



export function getApiErrorMessage(err, fallback = 'Bir hata oluştu.') {

  if (err?.response?.status === 429) {

    return (

      err?.response?.data?.hata ||

      'Çok fazla istek gönderildi. Birkaç dakika bekleyip tekrar deneyin.'

    );

  }

  if (err?.response?.data?.hata) return err.response.data.hata;

  if (err?.response?.data?.error) return err.response.data.error;



  const message = err?.message || '';

  const isNetworkError =

    message === 'Network Error' ||

    err?.code === 'ERR_NETWORK' ||

    err?.code === 'ECONNABORTED';



  if (isNetworkError) {

    const deviceHint = IS_ANDROID_EMULATOR

      ? ' Backend npm start ile acik olmali.'

      : Platform.OS === 'android'

        ? ' Telefon ve bilgisayar ayni Wi-Fi aginda olmali.'

        : ' Telefon ve bilgisayar ayni Wi-Fi aginda olmali.';

    return `Sunucuya baglanilamadi (${API_BASE_URL}). Backend calisiyor mu kontrol edin.${deviceHint}`;

  }



  return typeof message === 'string' && message ? message : fallback;

}

