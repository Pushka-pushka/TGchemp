
// src/api/index.js
export * from './authApi';
export * from './users';
export * from './equipment';
export * from './schemes';
export * from './schemeApi';
export * from './simulation';
export * from './rag';
export * from './progressApi';

// Если какие-то функции не экспортируются из schemeApi,
// добавьте их явно:
export { 
  loadSchemeFromBackend,
  saveSchemeToBackend 
} from './schemeApi';


// export * from './authApi';
// export * from './users';
// export * from './equipment';
// export * from './schemes'; // ✅ Экспортируем всё из schemes.js
// export * from './simulation';
// export * from './rag';
// export * from './progressApi';
// export * from './schemeApi'; // Если есть отдельный файл

// // export { authApi } from './authApi';
// // export { progressApi } from './progressApi';
// // export { saveSchemeToBackend, loadSchemeFromBackend } from './schemeApi';
