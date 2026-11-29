import { useCallback, useEffect, useState } from 'react';

import { bookingApi } from './bookingApi';
import type { Availability } from './types';

export type AvailabilityState =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'ready'; availability: Availability };

/** Free slots from the booking backend, with a `reload` for retries and after a slot is lost. */
export const useAvailability = () => {
  const [state, setState] = useState<AvailabilityState>({ status: 'loading' });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let isCancelled = false;
    bookingApi
      .fetchAvailability()
      .then((availability) => {
        if (!isCancelled) setState({ status: 'ready', availability });
      })
      .catch(() => {
        if (!isCancelled) setState({ status: 'error' });
      });
    return () => {
      isCancelled = true;
    };
  }, [attempt]);

  const reload = useCallback(() => {
    setState({ status: 'loading' });
    setAttempt((count) => count + 1);
  }, []);

  return { state, reload };
};
