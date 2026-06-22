import { useEffect } from 'react';
import * as signalR from '@microsoft/signalr';
import { getConnection, startConnection } from '../services/hubConnection';
import { applyMachineUpdate, setConnected, receiveAlert, updateOrder, fetchAll } from '../store/factorySlice';
import type { MachineStatusUpdate, Alert, ProductionOrder } from '../types';
import { useAppDispatch } from './useAppDispatch';

export function useSignalR() {
  const dispatch = useAppDispatch();

  // One-time setup: register handlers and start connection
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => {
    const conn = getConnection();

    conn.on('MachineUpdate', (update: MachineStatusUpdate) => dispatch(applyMachineUpdate(update)));
    conn.on('AlertBroadcast', (alert: Alert) => dispatch(receiveAlert(alert)));
    conn.on('OrderUpdate', (order: ProductionOrder) => dispatch(updateOrder(order)));
    conn.on('SystemReset', () => dispatch(fetchAll() as any));

    conn.onreconnected(async () => {
      try { await conn.invoke('JoinFactory'); } catch { /* ok */ }
      dispatch(setConnected(true));
    });
    conn.onclose(() => dispatch(setConnected(false)));

    const tryConnect = async () => {
      for (let attempt = 0; attempt < 25; attempt++) {
        try {
          await startConnection();
          if (conn.state === signalR.HubConnectionState.Connected) {
            dispatch(setConnected(true));
            return;
          }
        } catch { /* retry */ }
        await new Promise(r => setTimeout(r, Math.min(1000 + attempt * 800, 10000)));
      }
    };
    tryConnect();
  }, []); // intentionally empty — runs once, dispatch is stable

  // Heartbeat: sync real connection state to Redux every 3s
  useEffect(() => {
    const conn = getConnection();
    const id = setInterval(() => {
      dispatch(setConnected(conn.state === signalR.HubConnectionState.Connected));
    }, 3000);
    return () => clearInterval(id);
  }, [dispatch]);
}
