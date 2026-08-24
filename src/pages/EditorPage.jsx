// src/pages/EditorPage.jsx
import { useEffect } from 'react';
import { useParams } from 'react-router-dom';
import useSchemeStore from '../store/schemeStore';
import useChatStore from '../store/chatStore';
import Palette from '../components/features/Palette/Palette';
import SchemeCanvas from '../components/features/Canvas/SchemeCanvas';
import './EditorPage.css';

const EditorPage = () => {
  const { schemeId } = useParams();
  const { setContext } = useChatStore();
  const { clearScheme } = useSchemeStore();

  useEffect(() => {
    setContext(`Редактор мнемосхем (ID: ${schemeId || 'новая'}). Пользователь создает технологическую схему установки ЭЛОУ-АВТ.`);
    return () => {
      setContext(null);
      clearScheme();
    };
  }, [schemeId, setContext, clearScheme]);

  return (
    <div className="editor-page">
      <div className="editor-toolbar">
        
        {/* Здесь могут быть кнопки сохранения, загрузки и т.д. */}
      </div>
      <div className="editor-content">
        <Palette />
        <SchemeCanvas schemeId={schemeId} />
      </div>
    </div>
  );
};

export default EditorPage;