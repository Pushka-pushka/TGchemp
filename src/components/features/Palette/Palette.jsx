// src/components/features/Palette/Palette.jsx
import { useEffect, useState } from 'react';
import useSchemeStore from '../../store/schemeStore';
import './Palette.css';






const Palette = () => {

    console.log('🔍 Palette: Проверка данных');
console.log('  types:', types);
console.log('  groups:', groups);
console.log('  isLoading:', isLoading);



  const { types, groups, loadTypesAndGroups, isLoading } = useSchemeStore();
  const [expandedTypes, setExpandedTypes] = useState({});

  // Загрузка данных при монтировании
  useEffect(() => {
    console.log('🔄 Palette: Загрузка типов и групп...');
    loadTypesAndGroups();
  }, [loadTypesAndGroups]);

  // Отладка: показываем, что загружено
  useEffect(() => {
    console.log('📊 Palette: Типы:', types);
    console.log('📊 Palette: Группы:', groups);
  }, [types, groups]);

  const toggleType = (typeId) => {
    setExpandedTypes(prev => ({
      ...prev,
      [typeId]: !prev[typeId],
    }));
  };

  const onDragStart = (event, group) => {
    event.dataTransfer.setData('application/reactflow', JSON.stringify({
      type: 'circuitComponent',
      data: {
        groupId: group.id,
        label: group.name,
        componentType: group.type?.name?.toLowerCase() || 'default',
        imagePath: group.image_path,
        isActive: true,
      },
    }));
    event.dataTransfer.effectAllowed = 'move';
    console.log('🖱️ Перетаскивание:', group.name);
  };

  // Если данные загружаются
  if (isLoading) {
    return (
      <div className="palette">
        <h3 className="palette-title">📦 Компоненты</h3>
        <div className="palette-loading">Загрузка компонентов...</div>
      </div>
    );
  }

  // Если нет типов и групп
  if (!types.length && !groups.length) {
    return (
      <div className="palette">
        <h3 className="palette-title">📦 Компоненты</h3>
        <div className="palette-empty">
          <p>Нет доступных компонентов</p>
          <p style={{ fontSize: '12px', color: '#94a3b8' }}>
            Проверьте подключение к серверу или MOCK-данные
          </p>
        </div>
      </div>
    );
  }

  // Группировка групп по типам
  const groupsByType = types.map(type => ({
    ...type,
    groups: groups.filter(g => g.type_id === type.id),
  }));

  return (
    <div className="palette">
      <h3 className="palette-title">📦 Компоненты</h3>
      <div className="palette-list">
        {groupsByType.map((type) => (
          <div key={type.id} className="palette-type">
            <div 
              className="palette-type-header"
              onClick={() => toggleType(type.id)}
            >
              <span className="type-icon">{expandedTypes[type.id] ? '▼' : '▶'}</span>
              <span className="type-name">{type.name}</span>
              <span className="type-count">({type.groups.length})</span>
            </div>
            {expandedTypes[type.id] && (
              <div className="palette-items">
                {type.groups.map((group) => (
                  <div
                    key={group.id}
                    className="palette-item"
                    draggable
                    onDragStart={(e) => onDragStart(e, group)}
                    title={`Перетащите ${group.name} на рабочую область`}
                  >
                    {group.image_path ? (
                      <img 
                        src={group.image_path} 
                        alt={group.name}
                        className="palette-item-icon"
                        onError={(e) => {
                          console.warn('⚠️ Не удалось загрузить иконку:', group.image_path);
                          e.target.style.display = 'none';
                          e.target.nextSibling.style.display = 'flex';
                        }}
                      />
                    ) : null}
                    <div style={{ 
                      display: group.image_path ? 'none' : 'flex',
                      width: '32px',
                      height: '32px',
                      alignItems: 'center',
                      justifyContent: 'center',
                      fontSize: '18px',
                      marginRight: '12px'
                    }}>
                      {group.type_id === 1 && '🏛️'}
                      {group.type_id === 2 && '🛢️'}
                      {group.type_id === 3 && '⚙️'}
                      {group.type_id === 4 && '🔆'}
                      {group.type_id === 5 && '🔧'}
                      {group.type_id === 6 && '⚡'}
                      {!group.type_id && '⬡'}
                    </div>
                    <span className="palette-item-name">{group.name}</span>
                    {group.designation && (
                      <span className="palette-item-designation">{group.designation}</span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default Palette;