import React, { memo } from 'react';
import { Handle, Position } from 'reactflow';
import useSchemeStore from '../../../store/schemeStore';

// 🔥 1. Адрес вашего работающего бэкенда
const BACKEND_URL = 'http://10.52.68.43:8000';

const CircuitNode = ({ id, data, selected }) => {
  const updateObjectParameter = useSchemeStore((state) => state.updateObjectParameter);
  
  const characteristics = data.characteristics || [];
  const ports = data.ports || [];
  const objectId = data.object_id || id;
  const label = data.label || data.custom_name || `Объект ${objectId}`;
  const rawImagePath = data.image;
  
  // 🔥 2. БЕЗОПАСНОЕ ПРЕОБРАЗОВАНИЕ ПУТИ (используем нативный URL)
  // Это гарантирует, что http:// не превратится в http:/
  const fullImagePath = rawImagePath 
    ? new URL(rawImagePath, BACKEND_URL).href 
    : null;

  const handleParameterChange = (char, newValue) => {
    if (objectId && updateObjectParameter) {
      const numValue = newValue === '' ? 0 : parseFloat(newValue);
      if (!isNaN(numValue)) {
        updateObjectParameter(objectId, char.designation, numValue);
      }
    }
  };

  return (
    <div style={{
      background: '#fff', border: selected ? '2px solid #3b82f6' : '1px solid #cbd5e1',
      borderRadius: '6px', height: '100%', width: '100%', display: 'flex', flexDirection: 'column',
      fontSize: '10px', boxShadow: selected ? '0 4px 6px -1px rgba(59, 130, 246, 0.3)' : '0 1px 3px rgba(0,0,0,0.1)',
      position: 'relative', minWidth: '150px', transition: 'border-color 0.2s, box-shadow 0.2s'
    }}>
      {/* ПОРТЫ */}
      {ports.map((port) => (
        <Handle
          key={port.port_id}
          id={`port-${port.port_id}`}
          type={port.port_type === 'input' ? 'target' : 'source'}
          position={port.port_type === 'input' ? Position.Left : Position.Right}
          style={{ 
            top: `${port.top}%`, background: port.port_type === 'input' ? '#3b82f6' : '#10b981',
            width: '10px', height: '10px', border: '2px solid white', cursor: 'crosshair'
          }}
          title={`${port.port_name} (ID: ${port.port_id})`}
        />
      ))}

      <div style={{ background: '#f8fafc', padding: '6px 4px', fontWeight: 'bold', textAlign: 'center', borderBottom: '1px solid #e2e8f0', fontSize: '11px', color: '#1e293b' }}>
        {label}
      </div>

      {/* 🔥 3. ОТРИСОВКА ИЗОБРАЖЕНИЯ */}
      {fullImagePath && (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '8px', flexGrow: 1, minHeight: '60px', backgroundColor: '#fafafa' }}>
          <img 
            src={fullImagePath} 
            alt={label} 
            style={{ maxWidth: '100%', maxHeight: '80px', objectFit: 'contain', pointerEvents: 'none' }} 
            onError={(e) => { 
              console.error(`[CircuitNode] Ошибка загрузки изображения: ${fullImagePath}`);
              e.target.style.display = 'none'; 
            }}
            onLoad={() => console.log(`[CircuitNode] Успешно загружено: ${fullImagePath}`)}
          />
        </div>
      )}

      {/* ПАРАМЕТРЫ */}
      <div style={{ padding: '6px', borderTop: '1px solid #e2e8f0', maxHeight: '180px', overflowY: 'auto', background: '#ffffff' }}>
        {characteristics.length > 0 ? (
          characteristics.map((c) => {
            const currentValue = c.current_value !== undefined ? c.current_value : c.min_value;
            const isEditable = c.is_technological || c.is_required;
            return (
              <div key={c.char_id || c.designation} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px', borderBottom: '1px solid #f1f5f9', paddingBottom: '4px' }}>
                <span style={{ color: '#64748b', marginRight: '6px', fontSize: '10px', flexShrink: 0, maxWidth: '50%', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={c.description || c.characteristic_name}>
                  {c.designation}
                </span>
                {isEditable ? (
                  <input 
                    type="number" 
                    step="0.1" 
                    min={c.min_value} 
                    max={c.max_value} 
                    value={currentValue} 
                    onChange={(e) => handleParameterChange(c, e.target.value)} 
                    style={{ width: '55px', padding: '3px 4px', border: '1px solid #cbd5e1', borderRadius: '4px', fontSize: '10px', textAlign: 'right', outline: 'none' }} 
                    onFocus={(e) => e.target.style.borderColor = '#3b82f6'} 
                    onBlur={(e) => e.target.style.borderColor = '#cbd5e1'} 
                  />
                ) : (
                  <span style={{ fontWeight: '600', fontSize: '10px', color: '#334155', textAlign: 'right' }}>
                    {currentValue}
                    {c.unit_of_measure && <span style={{ fontSize: '9px', color: '#94a3b8', marginLeft: '2px' }}>{c.unit_of_measure}</span>}
                  </span>
                )}
              </div>
            );
          })
        ) : (
          <div style={{ color: '#94a3b8', fontSize: '10px', textAlign: 'center', padding: '8px 4px' }}>Нет параметров</div>
        )}
      </div>
    </div>
  );
};

export default memo(CircuitNode);