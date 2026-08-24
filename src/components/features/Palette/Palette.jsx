// src/components/features/Palette/Palette.jsx
import { useEffect, useState } from 'react';
import useSchemeStore from '../../store/schemeStore';

const Palette = () => {
  const { types, groups, loadTypesAndGroups } = useSchemeStore();
  const [expandedTypes, setExpandedTypes] = useState({});

  useEffect(() => {
    loadTypesAndGroups();
  }, [loadTypesAndGroups]);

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
  };

  // Группировка по типам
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
                      />
                    ) : (
                      <span className="palette-item-emoji">⬡</span>
                    )}
                    <span className="palette-item-name">{group.name}</span>
                    <span className="palette-item-designation">{group.designation}</span>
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