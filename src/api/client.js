// src/api/client.js
import axios from 'axios';
import { USE_MOCK, API_BASE_URL } from '../config/apiConfig';
import { mockApi } from '../mock/mockService';

// Создаем реальный клиент
const realApiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

// Перехватчик для обработки ошибок
realApiClient.interceptors.response.use(
  response => response,
  error => {
    console.error('API Error:', error.response?.data || error.message);
    return Promise.reject(error);
  }
);





// MOCK-клиент
const mockClient = {
  get: async (url) => {
    console.log(`📡 MOCK GET: ${url}`);
    if (url === '/types') return mockApi.getTypes();
    if (url === '/groups') return mockApi.getGroups();
    if (url.startsWith('/schemes/')) {
      const schemeId = parseInt(url.split('/')[2]);
      return mockApi.getSchemeById(schemeId);
    }
    if (url.startsWith('/schemes/') && url.includes('/objects')) {
      const schemeId = parseInt(url.split('/')[2]);
      return mockApi.getSchemeObjects(schemeId);
    }
    throw new Error(`MOCK: Неизвестный GET запрос: ${url}`);
  },
  
  post: async (url, data) => {
    console.log(`📡 MOCK POST: ${url}`, data);
    if (url.startsWith('/schemes/') && url.includes('/objects')) {
      const schemeId = parseInt(url.split('/')[2]);
      return mockApi.createSchemeObject(schemeId, data);
    }
    if (url.startsWith('/schemes/') && url.includes('/connections')) {
      return mockApi.createConnection(data);
    }
    throw new Error(`MOCK: Неизвестный POST запрос: ${url}`);
  },
  
  patch: async (url, data) => {
    console.log(`📡 MOCK PATCH: ${url}`, data);
    if (url.startsWith('/schemes/objects/')) {
      const objectId = parseInt(url.split('/')[3]);
      return mockApi.updateSchemeObject(objectId, data);
    }
    throw new Error(`MOCK: Неизвестный PATCH запрос: ${url}`);
  },
  
  delete: async (url) => {
    console.log(`📡 MOCK DELETE: ${url}`);
    if (url.startsWith('/schemes/objects/')) {
      const objectId = parseInt(url.split('/')[3]);
      return mockApi.deleteSchemeObject(objectId);
    }
    if (url.startsWith('/schemes/connections/')) {
      const connectionId = parseInt(url.split('/')[3]);
      return mockApi.deleteConnection(connectionId);
    }
    throw new Error(`MOCK: Неизвестный DELETE запрос: ${url}`);
  },


 // ... существующие методы
  
 post: async (url, data) => {
  console.log(`📡 MOCK POST: ${url}`, data);
  
  if (url === '/schemes') {
    return mockApi.saveScheme(data);
  }
  
  if (url.startsWith('/schemes/') && url.includes('/objects')) {
    const schemeId = parseInt(url.split('/')[2]);
    return mockApi.createSchemeObject(schemeId, data);
  }
  
  // ... остальные обработчики
},

put: async (url, data) => {
  console.log(`📡 MOCK PUT: ${url}`, data);
  if (url.startsWith('/schemes/')) {
    const schemeId = parseInt(url.split('/')[2]);
    return mockApi.updateScheme(schemeId, data);
  }
  throw new Error(`MOCK: Неизвестный PUT запрос: ${url}`);
},





};

// Экспортируем нужный клиент
export const apiClient = USE_MOCK ? mockClient : realApiClient;

// Для реального клиента оставляем интерцепторы
export default apiClient;




// import axios from 'axios';

// const apiClient = axios.create({
//   baseURL: 'http://localhost:8000/api/v1', // URL вашего бэкенда
//   headers: {
//     'Content-Type': 'application/json',
//   },
//   timeout: 10000,
// });

// // Перехватчик для обработки ошибок
// apiClient.interceptors.response.use(
//   response => response,
//   error => {
//     console.error('API Error:', error.response?.data || error.message);
//     // Здесь можно добавить глобальную обработку ошибок (например, показать тост)
//     return Promise.reject(error);
//   }
// );

// export default apiClient;