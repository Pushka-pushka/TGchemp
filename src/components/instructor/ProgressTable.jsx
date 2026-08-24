
// src/components/instructor/ProgressTable.jsx
import {
  Alert,
  Box,
  Chip,
  CircularProgress,
  IconButton,
  Paper,
  Table,
  TableBody,
  TableCell, // Исправлено: TableCell с большой буквы C
  TableContainer,
  TableHead,
  TableRow,
  Tooltip,
  Typography,
} from '@mui/material';
import DownloadIcon from '@mui/icons-material/Download';
import DescriptionIcon from '@mui/icons-material/Description';
import { useState } from 'react';
import { useStudentProgress } from '../../hooks';

const STATUS_LABELS = {
  not_started: 'Не начато',
  in_progress: 'В процессе',
  completed: 'Завершено',
};

const STATUS_COLORS = {
  not_started: 'default',
  in_progress: 'warning',
  completed: 'success',
};

function StatusChip({ status }) {
  return (
    <Chip
      label={STATUS_LABELS[status]}
      color={STATUS_COLORS[status]}
      size="small"
    />
  );
}

function ScoreCell({ score }) {
  return score !== null && score !== undefined ? `${score}%` : '—';
}

/**
 * Компонент для отображения и скачивания документа результата
 */
function ResultDocumentCell({ filePath, studentName }) {
  const [isDownloading, setIsDownloading] = useState(false);

  console.log('📄 ResultDocumentCell:', {
    filePath,
    studentName,
    hasDocument: Boolean(filePath),
  });

  // Если документа нет
  if (!filePath) {
    return (
      <Typography
        variant="body2"
        color="textSecondary"
        sx={{ fontStyle: 'italic' }}
      >
        Нет документа
      </Typography>
    );
  }

  /**
   * Обработчик скачивания документа
   */
  const handleDownload = async () => {
    setIsDownloading(true);

    console.log('📥 Скачивание документа:', {
      path: filePath,
      studentName,
    });

    try {
      // Формируем имя файла
      const fileName = studentName
        ? `${studentName.replace(/\s+/g, '_')}_результат.docx`
        : 'результат.docx';

      // Создаем ссылку для скачивания
      const link = document.createElement('a');
      link.href = filePath;
      link.download = fileName;
      link.target = '_blank';
      link.rel = 'noopener noreferrer';

      // Добавляем в DOM и кликаем
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      console.log('✅ Документ скачан:', fileName);
    } catch (error) {
      console.error('❌ Ошибка скачивания:', error);
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <Box display="flex" alignItems="center" justifyContent="center">
      <Tooltip title={`Скачать отчет для ${studentName || 'студента'}`}>
        <IconButton
          onClick={handleDownload}
          disabled={isDownloading}
          size="small"
          color="primary"
          sx={{
            '&:hover': {
              backgroundColor: 'primary.light',
              color: 'white',
            },
          }}
        >
          {isDownloading ? (
            <CircularProgress size={20} color="inherit" />
          ) : (
            <DownloadIcon fontSize="small" />
          )}
        </IconButton>
      </Tooltip>
      <Typography variant="caption" sx={{ ml: 1 }}>
        {isDownloading ? 'Скачивание...' : 'Скачать'}
      </Typography>
    </Box>
  );
}

export function ProgressTable() {
  const { progress, loading, error } = useStudentProgress();

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return <Alert severity="error">{error}</Alert>;
  }

  return (
    <TableContainer component={Paper}>
      <Table>
        <TableHead>
          <TableRow>
            <TableCell>ID ученика</TableCell>
            <TableCell>ФИО</TableCell>
            <TableCell align="center">Обучение</TableCell>
            <TableCell align="center">Балл</TableCell>
            <TableCell align="center">Тестирование</TableCell>
            <TableCell align="center">Балл</TableCell>
            <TableCell align="center">Экзамен</TableCell>
            <TableCell align="center">Балл</TableCell>
            <TableCell>Последняя активность</TableCell>
            {/* Исправлено: TableCell вместо Tablecell */}
            <TableCell align="center">Отчет по нейроинтерфейсу</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {progress.map((row) => (
            <TableRow key={row.id} hover>
              <TableCell>{row.studentId}</TableCell>
              <TableCell>{row.studentName}</TableCell>
              <TableCell align="center">
                <StatusChip status={row.trainingStatus} />
              </TableCell>
              <TableCell align="center">
                <ScoreCell score={row.trainingScore} />
              </TableCell>
              <TableCell align="center">
                <StatusChip status={row.testingStatus} />
              </TableCell>
              <TableCell align="center">
                <ScoreCell score={row.testingScore} />
              </TableCell>
              <TableCell align="center">
                <StatusChip status={row.examStatus} />
              </TableCell>
              <TableCell align="center">
                <ScoreCell score={row.examScore} />
              </TableCell>
              <TableCell>
                {row.lastActivity 
                  ? new Date(row.lastActivity).toLocaleString('ru-RU')
                  : '—'
                }
              </TableCell>
              <TableCell align="center">
                <ResultDocumentCell 
                  filePath={row.resultDock} 
                  studentName={row.studentName}
                />
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
}

export default ProgressTable;





// import {
//   Alert,
//   Box,
//   Chip,
//   CircularProgress,
//   Paper,
//   Table,
//   TableBody,
//   TableCell,
//   TableContainer,
//   TableHead,
//   TableRow,
// } from '@mui/material';
// import { useStudentProgress } from '../../hooks';

// const STATUS_LABELS = {
//   not_started: 'Не начато',
//   in_progress: 'В процессе',
//   completed: 'Завершено',
// };

// const STATUS_COLORS = {
//   not_started: 'default',
//   in_progress: 'warning',
//   completed: 'success',
// };

// function StatusChip({ status }) {
//   return (
//     <Chip
//       label={STATUS_LABELS[status]}
//       color={STATUS_COLORS[status]}
//       size="small"
//     />
//   );
// }

// function ScoreCell({ score }) {
//   return score !== null ? `${score}%` : '—';
// }

// export function ProgressTable() {
//   const { progress, loading, error } = useStudentProgress();

//   if (loading) {
//     return (
//       <Box sx={{ display: 'flex', justifyContent: 'center', py: 4 }}>
//         <CircularProgress />
//       </Box>
//     );
//   }

//   if (error) {
//     return <Alert severity="error">{error}</Alert>;
//   }

//   return (
//     <TableContainer component={Paper}>
//       <Table>
//         <TableHead>
//           <TableRow>
//             <TableCell>ID ученика</TableCell>
//             <TableCell>ФИО</TableCell>
//             <TableCell align="center">Обучение</TableCell>
//             <TableCell align="center">Балл</TableCell>
//             <TableCell align="center">Тестирование</TableCell>
//             <TableCell align="center">Балл</TableCell>
//             <TableCell align="center">Экзамен</TableCell>
//             <TableCell align="center">Балл</TableCell>
//             <TableCell>Последняя активность</TableCell>
//             <Tablecell>Отчет по нейроинтерфейCоСУ</Tablecell>
//           </TableRow>
//         </TableHead>
//         <TableBody>
//           {progress.map((row) => (
//             <TableRow key={row.id} hover>
//               <TableCell>{row.studentId}</TableCell>
//               <TableCell>{row.studentName}</TableCell>
//               <TableCell align="center">
//                 <StatusChip status={row.trainingStatus} />
//               </TableCell>
//               <TableCell align="center">
//                 <ScoreCell score={row.trainingScore} />
//               </TableCell>
//               <TableCell align="center">
//                 <StatusChip status={row.testingStatus} />
//               </TableCell>
//               <TableCell align="center">
//                 <ScoreCell score={row.testingScore} />
//               </TableCell>
//               <TableCell align="center">
//                 <StatusChip status={row.examStatus} />
//               </TableCell>
//               <TableCell align="center">
//                 <ScoreCell score={row.examScore} />
//               </TableCell>
//               <TableCell>
//                 {new Date(row.lastActivity).toLocaleString('ru-RU')}
//               </TableCell>
//             </TableRow>
//           ))}
//         </TableBody>
//       </Table>
//     </TableContainer>
//   );
// }
