// src/components/Canvas/customNodes/CircuitNode.jsx
import React, { memo } from 'react';
import { Handle, Position } from 'reactflow';
import useSchemeStore from '../../../store/schemeStore';

const CircuitNode = ({ id, data, selected }) => {
  // Получаем функцию обновления параметра из store
  const updateObjectParameter = useSchemeStore((state) => state.updateObjectParameter);
  
  const characteristics = data.characteristics || [];
  const ports = data.ports || [];
  const objectId = data.object_id;

  // Обработчик изменения значения параметра
  const handleParameterChange = (char, newValue) => {
    if (objectId && updateObjectParameter) {
      updateObjectParameter(objectId, char.designation, parseFloat(newValue) || 0);
    }
  };

  return (
    <div style={{
      background: '#fff',
      border: selected ? '2px solid #3b82f6' : '1px solid #d1d5db',
      borderRadius: '4px',
      height: '100%',
      width: '100%',
      display: 'flex',
      flexDirection: 'column',
      fontSize: '10px',
      boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
      position: 'relative',
      minWidth: '150px'
    }}>
      {/* ПОРТЫ: Самое важное для связей */}
      {ports.map((port) => (
        <Handle
          key={port.port_id}
          id={`port-${port.port_id}`}
          type={port.port_type === 'input' ? 'target' : 'source'}
          position={port.port_type === 'input' ? Position.Left : Position.Right}
          style={{ 
            top: `${port.top}%`, 
            background: port.port_type === 'input' ? '#3b82f6' : '#10b981',
            width: '10px',
            height: '10px',
            border: '2px solid white'
          }}
        />
      ))}

      {/* Заголовок узла */}
      <div style={{ 
        background: '#f8fafc', 
        padding: '4px', 
        fontWeight: 'bold', 
        textAlign: 'center', 
        borderBottom: '1px solid #e2e8f0',
        fontSize: '11px'
      }}>
        {data.label || data.custom_name || `Объект ${objectId}`}
      </div>

      {/* Поля параметров оборудования */}
      <div style={{ padding: '6px', flexGrow: 1, overflowY: 'auto', maxHeight: '200px' }}>
        {characteristics.length > 0 ? (
          characteristics.map((c) => (
            <div 
              key={c.char_id} 
              style={{ 
                display: 'flex', 
                justifyContent: 'space-between', 
                alignItems: 'center',
                marginBottom: '4px', 
                borderBottom: '1px solid #f1f5f9',
                paddingBottom: '2px'
              }}
            >
              <span 
                style={{ 
                  color: '#64748b', 
                  marginRight: '5px',
                  fontSize: '9px',
                  flexShrink: 0
                }}
                title={c.description || c.characteristic_name}
              >
                {c.designation}
              </span>
              {c.is_technological || c.is_required ? (
                <input
                  type="number"
                  step="0.1"
                  min={c.min_value}
                  max={c.max_value}
                  defaultValue={c.min_value}
                  onChange={(e) => handleParameterChange(c, e.target.value)}
                  style={{
                    width: '60px',
                    padding: '2px 4px',
                    border: '1px solid #cbd5e1',
                    borderRadius: '3px',
                    fontSize: '9px',
                    textAlign: 'right'
                  }}
                  title={`${c.characteristic_name} (${c.unit_of_measure || 'ед.'})`}
                />
              ) : (
                <span style={{ 
                  fontWeight: 'bold',
                  fontSize: '9px',
                  color: '#334155'
                }}>
                  {c.min_value}
                  {c.unit_of_measure && <span style={{ fontSize: '8px', color: '#94a3b8' }}>{c.unit_of_measure}</span>}
                </span>
              )}
            </div>
          ))
        ) : (
          <div style={{ 
            color: '#94a3b8', 
            fontSize: '9px', 
            textAlign: 'center',
            padding: '4px'
          }}>
            Нет параметров
          </div>
        )}
      </div>
    </div>
  );
};

export default memo(CircuitNode);