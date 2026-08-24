// src/pages/TestPage.jsx
import { useEffect, useState } from 'react';
import { getTypes, getGroups, getSchemeById } from '../api/schemes';

const TestPage = () => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const testMocks = async () => {
      try {
        console.log('🧪 Тестирование MOCK-данных...');
        
        // Тест 1: Получение типов
        const typesRes = await getTypes();
        console.log('✅ Типы:', typesRes.data);
        
        // Тест 2: Получение групп
        const groupsRes = await getGroups();
        console.log('✅ Группы:', groupsRes.data);
        
        // Тест 3: Получение схемы
        const schemeRes = await getSchemeById(1);
        console.log('✅ Схема:', schemeRes.data);
        
        setData({
          types: typesRes.data,
          groups: groupsRes.data,
          scheme: schemeRes.data,
        });
      } catch (error) {
        console.error('❌ Ошибка тестирования MOCK:', error);
      } finally {
        setLoading(false);
      }
    };

    testMocks();
  }, []);

  if (loading) return <div>Загрузка тестовых данных...</div>;

  return (
    <div style={{ padding: '20px' }}>
      <h1>🧪 Тестирование MOCK-данных</h1>
      
      <div style={{ marginBottom: '20px' }}>
        <h3>📊 Типы оборудования ({data?.types?.length || 0})</h3>
        <ul>
          {data?.types?.map(type => (
            <li key={type.id}>{type.name} - {type.description}</li>
          ))}
        </ul>
      </div>

      <div style={{ marginBottom: '20px' }}>
        <h3>🔧 Группы оборудования ({data?.groups?.length || 0})</h3>
        <ul>
          {data?.groups?.map(group => (
            <li key={group.id}>
              {group.designation} - {group.name} 
              ({group.type_id === 1 ? 'Колонный' : 
                group.type_id === 2 ? 'Емкостной' : 
                group.type_id === 3 ? 'Насосный' : 'Другое'})
            </li>
          ))}
        </ul>
      </div>

      <div>
        <h3>📐 Объекты на схеме ({data?.scheme?.objects?.length || 0})</h3>
        <ul>
          {data?.scheme?.objects?.map(obj => (
            <li key={obj.object_id}>
              {obj.custom_name} - позиция: ({obj.pos_x}, {obj.pos_y})
              {obj.is_active ? ' ✅ Активен' : ' 🔴 Неактивен'}
            </li>
          ))}
        </ul>
      </div>

      <div>
        <h3>🔗 Соединения ({data?.scheme?.connections?.length || 0})</h3>
        <ul>
          {data?.scheme?.connections?.map(conn => (
            <li key={conn.connection_id}>
              {conn.source_object_id} → {conn.target_object_id} 
              (диаметр: {conn.pipe_diameter} мм)
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default TestPage;