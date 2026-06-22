import * as signalR from '@microsoft/signalr';

let connection: signalR.HubConnection | null = null;

export function getConnection(): signalR.HubConnection {
  if (!connection) {
    connection = new signalR.HubConnectionBuilder()
      .withUrl('http://localhost:5051/hubs/factory', {
        withCredentials: false, // required when backend uses AllowAnyOrigin()
      })
      .withAutomaticReconnect([0, 2000, 5000, 10000, 15000])
      .configureLogging(signalR.LogLevel.Warning)
      .build();
  }
  return connection;
}

export async function startConnection(): Promise<void> {
  const conn = getConnection();
  if (conn.state === signalR.HubConnectionState.Connected) {
    try { await conn.invoke('JoinFactory'); } catch { /* already in group */ }
    return;
  }
  if (conn.state !== signalR.HubConnectionState.Disconnected) return;
  await conn.start();
  await conn.invoke('JoinFactory');
}

export async function stopConnection(): Promise<void> {
  if (connection && connection.state !== signalR.HubConnectionState.Disconnected) {
    await connection.stop();
  }
}
