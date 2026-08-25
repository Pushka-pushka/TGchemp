// src/hooks/useSimulation.js
import { useEffect, useRef, useState, useCallback } from 'react';
import { startSession, stopSession, logAction } from '../api/simulation';
import { calculateFormula } from '../api/formulas';
import useSimStore from '../store/simStore';
// Импортируем проверку как функцию, если это возможно, 
// либо используем логику внутри useEffect. 
// В данном случае предполагаем, что victoryCheck - это логика проверки.

export const useSimulation = () => {
  const {
    sessionId,
    status,
    currentTick,
    states,
    setSession,
    updateStates,
    setStatus,
    incrementTick,
  } = useSimStore();

  const [operatorActions, setOperatorActions] = useState([]);
  const timerRef = useRef(null);
  
  // Используем Ref для доступа к актуальному состоянию внутри интервала
  // Это предотвращает проблему "замыкания" старых данных
  const stateRef = useRef(states);
  useEffect(() => {
    stateRef.current = states;
  }, [states]);

  // Остановка симуляции
  const stop = useCallback(async (finalStatus) => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    
    try {
      // sessionId берем напрямую из стора
      const currentSessionId = useSimStore.getState().sessionId;
      await stopSession(currentSessionId, finalStatus);
      setStatus(finalStatus);
      console.log(`Симуляция остановлена со статусом: ${finalStatus}`);
    } catch (error) {
      console.error('Ошибка при остановке сессии:', error);
      setStatus(finalStatus); // Устанавливаем статус даже при ошибке сети
    }
  }, [setStatus]);

  // Шаг симуляции (тик)
  const performTick = useCallback(async () => {
    try {
      const currentStates = stateRef.current;
      const currentTickVal = useSimStore.getState().currentTick;

      // 1. Подготовка данных для физического ядра (согласно ТЗ)
      const payload = {
        formula_code: 'REFLUX_SYSTEM_STEP',
        inputs: {
          fi_curr: currentStates.FI_201 || 80.0,
          ti_curr: currentStates.TI_201 || 125.0,
          pi_curr: currentStates.PI_201 || 1.2,
          lic_curr: currentStates.LIC_201 || 50.0,
          u: currentStates.U || 45.0,
          k_health: currentStates.K_HEALTH || 1.0, 
          pump_status: currentStates.PUMP_STATUS || 1,
          dt: 1.0,
        },
      };

      // 2. Запрос к бэкенду на расчет физики
      const response = await calculateFormula(payload);
      const outputs = response.data.outputs;

      // 3. Обновление стейта новыми данными
      updateStates({
        FI_201: outputs.FI_201,
        TI_201: outputs.TI_201,
        PI_201: outputs.PI_201,
        LIC_201: outputs.LIC_201,
      });

      // 4. Проверка условий (ПАЗ и Норма)
      // ВАЖНО: Выносим логику из хука useVictoryCheck сюда или в отдельную функцию
      if (outputs.PI_201 >= 2.0) { // Пример критического давления ПАЗ
        await stop('FAILED');
        return;
      }

      // 5. Логирование действий оператора, если они были
      if (operatorActions.length > 0) {
        const currentSessionId = useSimStore.getState().sessionId;
        for (const action of operatorActions) {
          await logAction(currentSessionId, {
            timestamp_tick: currentTickVal,
            ...action,
          });
        }
        setOperatorActions([]); 
      }

      incrementTick();
    } catch (error) {
      console.error('Ошибка в тике симуляции:', error);
      // Если бэкенд недоступен, симуляцию лучше остановить
      // stop('FAILED'); 
    }
  }, [operatorActions, incrementTick, updateStates, stop]);

  // Запуск таймера
  const startTimer = useCallback(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    timerRef.current = setInterval(() => {
      const currentStatus = useSimStore.getState().status;
      if (currentStatus === 'running') {
        performTick();
      }
    }, 1000);
  }, [performTick]);

  // Запуск сессии
  const start = async (schemeId, userId, scenarioId) => {
    try {
      const response = await startSession({
        scheme_id: schemeId,
        user_id: userId,
        scenario_id: scenarioId
      });
      
      setSession(response.data);
      setStatus('running');
      startTimer();
      console.log('Симуляция запущена, ID сессии:', response.data.session_id);
    } catch (error) {
      console.error('Не удалось запустить симуляцию:', error);
    }
  };

  // Регистрация действия оператора
  const registerAction = (action) => {
    setOperatorActions((prev) => [...prev, action]);
  };

  // Очистка при размонтировании компонента
  useEffect(() => {
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, []);

  return {
    start,
    stop,
    registerAction,
    status,
    currentTick,
    states,
  };
};