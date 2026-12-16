import { addListener, createListenerMiddleware, type ListenerEffectAPI, type TypedStartListening} from '@reduxjs/toolkit'
import type { AppDispatch, RootState } from './create-store';
import type { AppDependencies } from '../config/dependencies';



export const listenerMiddleware = createListenerMiddleware();


export const startAppListening = listenerMiddleware.startListening as AppStartListening

export const addAppListener = addListener.withTypes<RootState,AppDispatch>();

export type ListenerEffectTypeAPI = ListenerEffectAPI<RootState, AppDispatch,AppDependencies>;

export type AppStartListening = TypedStartListening<RootState, AppDispatch, AppDependencies>;