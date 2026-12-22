import { useEffect, useState } from 'react';
import Axios from 'axios';
import axios, { errorMessage } from './axios';

export interface ApiState<T> {
    data: T | null,
    error: string | null,
    loading: boolean,
}

/**
 * GET an API path and track its state. Pass null to skip the request (e.g. until a dependency is ready).
 * The request is aborted when the path changes or the component unmounts.
 */
export function useApi<T>(path: string | null): ApiState<T> {
    const [state, setState] = useState<ApiState<T> & { path: string | null }>({ path: null, data: null, error: null, loading: false });

    useEffect(() => {
        if (path === null) {
            return;
        }

        const controller = new AbortController();

        axios.get<T>(path, { signal: controller.signal })
            .then((response) => setState({ path, data: response.data, error: null, loading: false }))
            .catch((error: unknown) => {
                if (!Axios.isCancel(error)) {
                    setState({ path, data: null, error: errorMessage(error), loading: false });
                }
            });

        return () => controller.abort();
    }, [path]);

    // Until the response for the current path arrives, report it as loading.
    if (path !== null && state.path !== path) {
        return { data: null, error: null, loading: true };
    }

    return { data: state.data, error: state.error, loading: state.loading };
}
