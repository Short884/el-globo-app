import { useCallback, useEffect, useRef, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { getErrorMessage } from '../api/client';

type Modo = 'inicial' | 'refresco' | 'silencioso';

/**
 * Carga datos al abrir la pantalla, permite "tirar para refrescar" y vuelve a
 * pedirlos (sin spinner) cada vez que la pantalla recupera el foco.
 */
export function useFetch<T>(fetcher: () => Promise<T>) {
  const [data, setData] = useState<T | null>(null);
  const [cargando, setCargando] = useState(true);
  const [refrescando, setRefrescando] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetcherRef = useRef(fetcher);
  fetcherRef.current = fetcher;
  const montado = useRef(true);
  const primerFoco = useRef(true);

  useEffect(() => {
    montado.current = true;
    return () => {
      montado.current = false;
    };
  }, []);

  const ejecutar = useCallback(async (modo: Modo) => {
    if (modo === 'inicial') setCargando(true);
    if (modo === 'refresco') setRefrescando(true);
    try {
      const resultado = await fetcherRef.current();
      if (!montado.current) return;
      setData(resultado);
      setError(null);
    } catch (e) {
      if (!montado.current) return;
      if (modo !== 'silencioso') setError(getErrorMessage(e));
    } finally {
      if (montado.current) {
        setCargando(false);
        setRefrescando(false);
      }
    }
  }, []);

  useEffect(() => {
    void ejecutar('inicial');
  }, [ejecutar]);

  useFocusEffect(
    useCallback(() => {
      if (primerFoco.current) {
        primerFoco.current = false;
        return;
      }
      void ejecutar('silencioso');
    }, [ejecutar]),
  );

  return {
    data,
    cargando,
    refrescando,
    error,
    recargar: () => ejecutar('inicial'),
    refrescar: () => ejecutar('refresco'),
  };
}
