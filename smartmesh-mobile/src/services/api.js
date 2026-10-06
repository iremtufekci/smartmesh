import axios from 'axios';

import { API_BASE_URL } from '../config/api';

import { getToken } from '../utils/storage';



const api = axios.create({

  baseURL: API_BASE_URL,

  timeout: 30000,

  headers: { 'Content-Type': 'application/json' },

});



api.interceptors.request.use(async (config) => {

  const token = await getToken();

  if (token) {

    config.headers.Authorization = `Bearer ${token}`;

  }

  const isFormData =

    config.data instanceof FormData ||

    (config.data && typeof config.data.append === 'function');

  if (isFormData) {

    delete config.headers['Content-Type'];

  }

  return config;

});



export default api;

