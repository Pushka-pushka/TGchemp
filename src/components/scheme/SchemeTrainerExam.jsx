// src/components/scheme/SchemeTrainerExam.jsx

import { useState } from 'react';
import { Box, Paper, Typography } from '@mui/material';
import TaskHeader from '../Header/TaskHeader';
import ElementsLibrary from '../Library/ElementsLibrary';
import SchemeCanvas from '../Canvas/SchemeCanvas';
import { TaskSector } from './TaskSector';

const HintWindow = ({ text }) => {
  if (!text) return null;
  return (
    <Paper
      elevation={3}
      sx={{
        position: 'absolute',
        top: 8,
        right: 8,
        maxWidth: 280,
        p: 2,
        bgcolor: 'rgba(255, 255, 255, 0.95)',
        borderRadius: 2,
        border: '1px solid',
        borderColor: 'grey.300',
        zIndex: 1000, // выше заголовка и canvas
      }}
    >
      <Typography variant="body2" color="text.secondary">
        {text}
      </Typography>
    </Paper>
  );
};

export function SchemeTrainer({ embedded = true, schemeId = 1, showSidebar = true }) {
  const [hint, setHint] = useState('💡 Перетащите компоненты на рабочую область и соедините их линиями.');

  console.log('...');

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        height: embedded ? '70vh' : '100vh',
        overflow: 'hidden',
        bgcolor: 'background.paper',
        position: 'relative', // добавлено для абсолютного позиционирования HintWindow
      }}
    >
      <TaskHeader compact={embedded} />

      <Box sx={{ p: embedded ? 0 : 2 }} />

      <Box
        sx={{
          display: 'flex',
          flexGrow: 1,
          minHeight: 0,
          borderTop: 1,
          borderColor: 'divider',
        }}
      >
        <Box sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
          <Paper
            elevation={0}
            square
            sx={{
              px: 2,
              py: 1,
              borderBottom: 1,
              borderColor: 'divider',
            }}
          >
          </Paper>

          <SchemeCanvas schemeId={schemeId} height="100%" />

          
        </Box>

        {showSidebar && <ElementsLibrary />}
      </Box>

      {/* Окно подсказок теперь в верхнем правом углу всего компонента */}
      <HintWindow text={hint} />
    </Box>
  );
}

// // src/components/scheme/SchemeTrainer.jsx
// import { Box, Paper, Typography } from '@mui/material';
// import TaskHeader from '../Header/TaskHeader';
// import ElementsLibrary from '../Library/ElementsLibrary';
// import SchemeCanvas from '../Canvas/SchemeCanvas';
// import { TaskSector } from './TaskSector';


// export function SchemeTrainer({ embedded = true, schemeId = 1, showSidebar = true }) {
//   // Логируем для отладки
//   console.log('🏗️ SchemeTrainer: schemeId =', schemeId, 'embedded =', embedded, 'showSidebar =', showSidebar);

//   return (
//     <Box
//       sx={{
//         display: 'flex',
//         flexDirection: 'column',
//         height: embedded ? '70vh' : '100vh',
//         overflow: 'hidden',
//         bgcolor: 'background.paper',
//       }}
//     >
//       <TaskHeader compact={embedded} />

//       {/* <Box sx={{ p: embedded ? 0 : 2 }}>
//         <TaskSector /> 
//         </Box> */}

//       <Box
//         sx={{
//           display: 'flex',
//           flexGrow: 1,
//           minHeight: 0,
//           borderTop: 1,
//           borderColor: 'divider',
//         }}
//       >
//         <Box sx={{ flexGrow: 1, display: 'flex', flexDirection: 'column', minWidth: 0 }}>
//           <Paper
//             elevation={0}
//             square
//             sx={{
//               px: 2,
//               py: 1,
//               borderBottom: 1,
//               borderColor: 'divider',
//             }}
//           >
//             {/* <Typography variant="subtitle2" color="text.secondary">
//               текст убран, работайте 
//             </Typography> */}


//           </Paper>
//           <SchemeCanvas schemeId={schemeId} height="100%" />
//         </Box>
        
//         {showSidebar && <ElementsLibrary />
//         }
//       </Box>
//     </Box>
//   );
// }