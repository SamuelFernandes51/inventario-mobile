import { useCallback, useEffect, useRef, useState } from 'react';
import { getErrorMessage } from '@/lib/http';

type AsyncState<T> = {
  data: T | null;
  loading: boolean;
  error: string | null;
};

type AsyncResult<T> = AsyncState<T> & {
  reload: () => void;
};

/**
 * Executa um carregamento assíncrono e expõe loading / erro / dados.
 * `loadKey` deve mudar quando os parâmetros do carregamento mudarem.
 */
export function useAsync<T>(load: () => Promise<T>, loadKey = 'default'): AsyncResult<T> {
  const loadRef = useRef(load);
  const [state, setState] = useState<AsyncState<T>>({
    data: null,
    loading: true,
    error: null,
  });
  const [activeKey, setActiveKey] = useState(loadKey);
  const [tick, setTick] = useState(0);

  // Reinicia o estado durante a renderização quando os parâmetros mudam.
  if (activeKey !== loadKey) {
    setActiveKey(loadKey);
    setState({ data: null, loading: true, error: null });
  }

  useEffect(() => {
    loadRef.current = load;
  });

  useEffect(() => {
    let alive = true;

    loadRef
      .current()
      .then((data) => {
        if (!alive) return;
        setState({ data, loading: false, error: null });
      })
      .catch((error: unknown) => {
        if (!alive) return;
        setState({ data: null, loading: false, error: getErrorMessage(error) });
      });

    return () => {
      alive = false;
    };
  }, [loadKey, tick]);

  const reload = useCallback(() => {
    setState((previous) => ({ ...previous, loading: true, error: null }));
    setTick((value) => value + 1);
  }, []);

  return { ...state, reload };
}
