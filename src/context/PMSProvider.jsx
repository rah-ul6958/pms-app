import React, { useReducer } from 'react';
import { PMSContext, PMSReducer, initialState } from './PMSContext';

export function PMSProvider({ children }) {
    const [state, dispatch] = useReducer(PMSReducer, initialState);

    return (
        <PMSContext.Provider value={{ state, dispatch }}>
            {children}
        </PMSContext.Provider>
    );
}
