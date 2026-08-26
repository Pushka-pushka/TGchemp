import axios from 'axios';

// 🔥 ЖЕСТКО ЗАДАННЫЙ IP ВАШЕГО РАБОТАЮЩЕГО БЕКЕНДА 🔥
const API_BASE_URL = 'http://10.52.68.43:8000/api/v1';

const API = axios.create({
  baseURL: API_BASE_URL,
});

export const fetchTypes = async () => {
  const { data } = await API.get('/types');
  return data; 
};

export const fetchGroups = async () => {
  const { data } = await API.get('/groups');
  return data; 
};