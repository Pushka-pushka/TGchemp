// src/components/DownloadButton/DownloadButton.jsx
import { useState } from 'react';

/**
 * Компонент кнопки скачивания документа
 * @param {Object} props - Свойства компонента
 * @param {string} props.filePath - Путь к файлу в public директории
 * @param {string} props.fileName - Имя файла для скачивания
 * @param {string} props.buttonText - Текст кнопки
 * @param {Object} props.sx - Дополнительные стили
 */
const DownloadButton = ({ 
  filePath, 
  fileName = 'document.docx',
  buttonText = 'Скачать',
  variant = 'contained',
  color = 'primary',
  size = 'medium',
  startIcon = null,
  sx = {},
}) => {
  const [isDownloading, setIsDownloading] = useState(false);
  const [error, setError] = useState(null);

  /**
   * Обработчик скачивания файла
   */
  const handleDownload = async () => {
    if (!filePath) {
      setError('Файл не найден');
      console.error('❌ Путь к файлу не указан');
      return;
    }

    setIsDownloading(true);
    setError(null);

    console.log('📥 Начало скачивания файла:', filePath);

    try {
      // Создаем ссылку для скачивания
      const link = document.createElement('a');
      link.href = filePath;
      link.download = fileName;
      
      // Добавляем ссылку в DOM
      document.body.appendChild(link);
      
      // Кликаем по ссылке
      link.click();
      
      // Удаляем ссылку из DOM
      document.body.removeChild(link);
      
      console.log('✅ Файл успешно скачан:', {
        filePath,
        fileName,
        timestamp: new Date().toISOString(),
      });
      
    } catch (error) {
      console.error('❌ Ошибка скачивания файла:', error);
      setError('Ошибка при скачивании файла');
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
      <button
        onClick={handleDownload}
        disabled={isDownloading || !filePath}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '8px',
          padding: '8px 16px',
          backgroundColor: color === 'primary' ? '#1976d2' : '#6c757d',
          color: '#ffffff',
          border: 'none',
          borderRadius: '4px',
          cursor: isDownloading ? 'wait' : 'pointer',
          opacity: isDownloading ? 0.6 : 1,
          fontSize: size === 'small' ? '12px' : '14px',
          transition: 'all 0.2s ease',
          ...sx,
        }}
        title={filePath ? `Скачать ${fileName}` : 'Файл недоступен'}
      >
        {isDownloading ? (
          <>
            <span className="spinner" style={{
              width: '16px',
              height: '16px',
              border: '2px solid #ffffff',
              borderTop: '2px solid transparent',
              borderRadius: '50%',
              animation: 'spin 1s linear infinite',
              display: 'inline-block',
            }} />
            <span>Скачивание...</span>
          </>
        ) : (
          <>
            {startIcon || (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                <polyline points="7 10 12 15 17 10" />
                <line x1="12" y1="15" x2="12" y2="3" />
              </svg>
            )}
            <span>{buttonText}</span>
          </>
        )}
      </button>
      
      {error && (
        <span style={{ color: '#dc3545', fontSize: '12px' }}>
          ⚠️ {error}
        </span>
      )}
      
      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </div>
  );
};

export default DownloadButton;