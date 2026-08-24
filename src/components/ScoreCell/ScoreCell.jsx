
// src/components/ScoreCell/ScoreCell.jsx
import DownloadButton from '../DownloadButton/DownloadButton';

/**
 * Компонент ячейки таблицы для отображения документа
 * @param {Object} props - Свойства компонента
 * @param {string} props.score - Путь к файлу документа
 * @param {string} props.studentName - Имя студента (для именования файла)
 */
const ScoreCell = ({ score, studentName }) => {
  console.log('📄 Рендер ScoreCell:', {
    score,
    studentName,
    hasDocument: Boolean(score),
  });

  // Если документ отсутствует
  if (!score) {
    return (
      <span style={{ 
        color: '#9e9e9e', 
        fontStyle: 'italic',
        fontSize: '14px' 
      }}>
        Нет документа
      </span>
    );
  }

  // Определяем имя файла для скачивания
  const getFileName = () => {
    if (studentName) {
      const cleanName = studentName.replace(/\s+/g, '_');
      return `${cleanName}_результат.docx`;
    }
    return 'результат.docx';
  };

  return (
    <DownloadButton
      filePath={score}
      fileName={getFileName()}
      buttonText="📄 Скачать"
      color="primary"
      size="small"
    />
  );
};

export default ScoreCell;
