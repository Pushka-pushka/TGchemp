// src/hooks/useChat.js (для стриминга)
import { useState } from 'react';

export const useChat = () => {
  const [isStreaming, setIsStreaming] = useState(false);

  // const sendStreamingQuestion = async (question, onChunk) => {
  //   setIsStreaming(true);
  //   const response = await fetch('http://localhost:8000/api/v1/query', {
  //     method: 'POST',
  //     headers: { 'Content-Type': 'application/json' },
  //     body: JSON.stringify(),
  //   });

  //   const reader = response.body.getReader();
  //   const decoder = new TextDecoder();

  //   while (true) {
  //     const { done, value } = await reader.read();
  //     if (done) break;
  //     const chunk = decoder.decode(value);
  //     onChunk(chunk);
  //   }

  //   setIsStreaming(false);
  // };
  const sendStreamingQuestion = async (question, onChunk) => {
  setIsStreaming(true);
  try {
    const response = await fetch('http://localhost:8000/api/v1/query', {
      method: 'POST',
      headers: { 
        'Content-Type': 'application/json' 
      },
      // ИСПРАВЛЕНО: передаем объект в JSON
      body: JSON.stringify({ question: question }), 
    });

    if (!response.ok) {
      // Это поможет увидеть ошибку 422 подробно в консоли
      const errorDetail = await response.json();
      console.error('Ошибка сервера:', errorDetail);
      throw new Error('Ошибка при запросе к нейросети');
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();

    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      const chunk = decoder.decode(value);
      onChunk(chunk);
    }
  } catch (error) {
    console.error('Streaming error:', error);
  } finally {
    // ВАЖНО: всегда выключаем загрузку, даже при ошибке
    setIsStreaming(false);
  }
};

  return { sendStreamingQuestion, isStreaming };
};