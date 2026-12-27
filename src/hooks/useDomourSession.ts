import { useEffect, useState } from 'react';

export interface DomourUser {
  id: string;
  username?: string;
  name?: string;
  email?: string;
}

export type DomourSessionState =
  | { status: 'loading' }
  | { status: 'guest' }
  | { status: 'authenticated'; user: DomourUser };

export function useDomourSession(): DomourSessionState {
  const [state, setState] = useState<DomourSessionState>({ status: 'loading' });

  useEffect(() => {
    const controller = new AbortController();

    fetch('/api/v1/session/me', {
      credentials: 'same-origin',
      cache: 'no-store',
      signal: controller.signal,
    })
      .then(async (resp) => {
        if (!resp.ok) {
          setState({ status: 'guest' });
          return;
        }
        const contentType = resp.headers.get('content-type') || '';
        if (!contentType.includes('application/json')) {
          setState({ status: 'guest' });
          return;
        }
        const data = (await resp.json()) as {
          authenticated?: boolean;
          user?: DomourUser;
        };
        if (data.authenticated && data.user && data.user.id) {
          setState({ status: 'authenticated', user: data.user });
        } else {
          setState({ status: 'guest' });
        }
      })
      .catch(() => {
        if (!controller.signal.aborted) {
          setState({ status: 'guest' });
        }
      });

    return () => {
      controller.abort();
    };
  }, []);

  return state;
}
