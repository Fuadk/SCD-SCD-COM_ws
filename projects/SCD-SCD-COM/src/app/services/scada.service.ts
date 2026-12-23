// src/app/services/scada.service.ts

import { Injectable, NgZone } from '@angular/core';
import { Observable, BehaviorSubject } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { environment } from '../../environments/environment';
import { io, Socket } from 'socket.io-client';


export interface BrowseTag {
    server_id: number;
    server_name: string;
    node_id: string;
    browse_name: string;
    namespace: number;
    node_class: string;                // 'Object' | 'Variable' | 'Method' | ...
    path: string;
    is_variable: boolean;
    display_name?: string;             // present for variables when browse read it
}

export interface ServerInfo {
  id: number;
  name: string;
  endpoint: string;
  status: string;
  connected: boolean;
  tagsCount: number;
  createdAt: string;
  errorCount?: number;
  reconnectAttempts?: number;
  lastUpdate?: string;
}

export interface ServerConfig {
  id: number;
  name: string;
  endpoint: string;
  status: string;
  tagsCount: number;
  createdAt: string;
}

export interface Alarm {
  id: string;              // was number — now the base64 EventId
  server_id?: number;
  server_name?: string;
  tag_name: string;
  node_id?: string;
  message: string;
  severity: string;
  acknowledged: boolean;
  active?: boolean;
  retain?: boolean;
  timestamp: string;
}

export interface WriteResult {
  success: boolean;
  error?: string;
}

@Injectable({
  providedIn: 'root'
})

export class SCADAService {
  private socket: Socket;
  private OPCUA_SERVER_BASE = environment.OPCUA_SERVER_BASE;
  private tagValues = new BehaviorSubject<any>({});
  private alarms = new BehaviorSubject<Alarm[]>([]);
  private alarmHistory = new BehaviorSubject<Alarm[]>([]);
  private servers = new BehaviorSubject<ServerInfo[]>([]);
  private currentServer = new BehaviorSubject<string>('Local');
  private connectionStatus = new BehaviorSubject<boolean>(false);
  private pollingInterval: any;
  private isPollingEnabled: boolean = false;
  
  // ✅ Track if servers have been loaded
  private isServersLoaded: boolean = false;

  constructor(
    private http: HttpClient,
    private ngZone: NgZone
  ) {
    console.log('opcua:SCADAService constructor - using HTTP polling');
    this.loadInitialData();
    this.startPolling();
    this.connectSocket();
  }
  private connectSocket(): void {
    this.socket = io(this.OPCUA_SERVER_BASE.replace('/api', ''), {
      transports: ['websocket', 'polling']
    });

    this.socket.on('connect', () => {
      console.log('opcua:🔌 WebSocket connected');
      // A restarted backend is told the update rate again.
      this.sendUpdateRate();
    });

    // Changed tags are pushed by the backend each time it reads them, which can be faster than the HTTP polling.
    this.socket.on('tag-updates', (updates: any) => {
      this.ngZone.run(() => {
        this.tagValues.next({ ...(this.tagValues.getValue() as any), ...updates });
      });
    });

    this.socket.on('alarm-updates', (alarms: Alarm[]) => {
      this.ngZone.run(() => {
        this.alarms.next(alarms);
      });
    });
    this.socket.on('alarm-history', (history: Alarm[]) => {
      this.ngZone.run(() => {
        this.alarmHistory.next(history);
      });
    });

    this.socket.on('disconnect', () => {
      console.log('opcua:🔌 WebSocket disconnected');
    });
  }
  // ============= Tag update rate =============

  private updateRateSeconds = 1;

  /** Asks the backend to read the tags at this rate (it reads no slower than every 2 seconds). */
  setUpdateRate(seconds: number): void {
    this.updateRateSeconds = seconds;
    this.sendUpdateRate();
  }

  private sendUpdateRate(): void {
    this.http.post(`${this.OPCUA_SERVER_BASE}/polling`, { interval: Math.round(this.updateRateSeconds * 1000) })
      // An older backend does not know this address: the diagram still limits how often the shapes are updated.
      .subscribe({ error: () => { } });
  }

  // ============= Polling Control Methods =============
  
  /**
   * Enable real-time polling (default state)
   */
enablePolling(): void {
  if (!this.isPollingEnabled) {
    console.log('opcua:✅ Enabling SCADA polling');
    this.isPollingEnabled = true;
    this.startPolling();

    // ✅ Reconnect socket
    if (this.socket && !this.socket.connected) {
      this.socket.connect();
      console.log('opcua:🔌 WebSocket reconnected (polling enabled)');
    }
  }
}

  /**
   * Disable real-time polling (use when entering edit mode)
   */
  disablePolling(): void {
  if (this.isPollingEnabled) {
    this.isPollingEnabled = false;

    if (this.pollingInterval) {
      clearInterval(this.pollingInterval);
      this.pollingInterval = null;
    }

    // ✅ Disconnect socket so no push events arrive
    if (this.socket?.connected) {
      this.socket.disconnect();
      console.log('opcua:⏸️ WebSocket disconnected (polling disabled)');
    }
  }
}

  /**
   * Get current polling state
   */
  isPollingActive(): boolean {
    return this.isPollingEnabled;
  }

  /**
   * Manually refresh data (useful after edit mode)
   */
  async refreshData(): Promise<void> {
    console.log('opcua:🔄 Manually refreshing SCADA data');
    await this.loadInitialData();
  }

  // ============= Polling - Tags Only =============
  
  private startPolling(): void {
    // Clear existing interval if any
    if (this.pollingInterval) {
      clearInterval(this.pollingInterval);
    }

    // Only start if polling is enabled
    if (!this.isPollingEnabled) {
      console.log('opcua:Polling is disabled, not starting');
      return;
    }
    //console.log('opcua:startPolling - Tags only (servers on demand)');
    this.pollingInterval = setInterval(async () => {
      //console.log('opcua:setInterval:', this.isPollingEnabled);
      if (!this.isPollingEnabled) return; // Extra safety check
      
      try {
        //console.log('opcua:http.get:', `${this.OPCUA_SERVER_BASE}/tags`);
        const tags = await this.http.get(`${this.OPCUA_SERVER_BASE}/tags`).toPromise();
        //console.log('opcua:tags:', tags);
        if (tags) {
          this.ngZone.run(() => {
            this.tagValues.next(tags);
          });
        }
         const alarms = await this.http.get<Alarm[]>(`${this.OPCUA_SERVER_BASE}/alarms`).toPromise();
        if (alarms) {
          this.ngZone.run(() => {
            this.alarms.next(alarms);
          });
        }
        // ✅ REMOVED: Servers are NOT polled here anymore
        // Servers are loaded on demand only
        
      } catch (error) {
        console.error('Polling failed:', error);
        this.ngZone.run(() => {
          this.connectionStatus.next(false);
        });
      }
    }, 2000);
  }

  // ============= Load Initial Data =============
  
  async loadInitialData(): Promise<void> {
    try {
      // Load tags
      const tags = await this.http.get(`${this.OPCUA_SERVER_BASE}/tags`).toPromise();
      if (tags) {
        this.tagValues.next(tags);
      }
      const alarms = await this.http.get<Alarm[]>(`${this.OPCUA_SERVER_BASE}/alarms`).toPromise();
      if (alarms) {
        this.alarms.next(alarms);
      }
         // ✅ Load alarm history ONCE on initialization, same as alarms above
        const alarmHistory = await this.http.get<Alarm[]>(`${this.OPCUA_SERVER_BASE}/alarms/history`).toPromise();
        if (alarmHistory) {
            this.alarmHistory.next(alarmHistory);
        }
      
      // ✅ Load servers ONCE on initialization
      await this.loadServers();
      
    } catch (error) {
      console.error('Failed to load initial data:', error);
    }
  }

  // ============= Servers - ON DEMAND ONLY =============
  
  /**
   * Load servers from backend - Call this when you need server data
   */
  async loadServers(): Promise<ServerInfo[]> {
    console.log('opcua:🔄 Loading servers on demand');
    try {
      const servers = await this.http.get<ServerInfo[]>(`${this.OPCUA_SERVER_BASE}/servers`).toPromise();
      if (servers) {
        this.ngZone.run(() => {
          const serversWithConnected = servers.map(s => ({
            ...s,
            connected: s.status === 'connected'
          }));
          this.servers.next(serversWithConnected);
          this.connectionStatus.next(serversWithConnected.some(s => s.connected));
          this.isServersLoaded = true;
        });
        return servers;
      }
      return [];
    } catch (error) {
      console.error('Failed to load servers:', error);
      return [];
    }
  }

  /**
   * Refresh servers - Call this when you need updated server status
   */
  async refreshServers(): Promise<ServerInfo[]> {
    console.log('opcua:🔄 Refreshing servers on demand');
    return this.loadServers();
  }

  /**
   * Get servers as observable (for components that subscribe)
   * Will auto-load if servers haven't been loaded yet
   */
  getServers(): Observable<ServerInfo[]> {
    // If servers haven't been loaded yet, trigger a load
    if (!this.isServersLoaded) {
      console.log('opcua:getServers - Auto-loading servers');
      this.loadServers();
    }
    return this.servers.asObservable();
  }

  /**
   * Get current server list (synchronous)
   */
  getCurrentServers(): ServerInfo[] {
    return this.servers.getValue();
  }

  /**
   * Check if servers are loaded
   */
  areServersLoaded(): boolean {
    return this.isServersLoaded;
  }

  // ============= Other Getters =============
  
  getCurrentServer(): Observable<string> {
    return this.currentServer.asObservable();
  }

  setCurrentServer(server: string): void {
    this.currentServer.next(server);
  }

  getTagValues(): Observable<any> {
    return this.tagValues.asObservable();
  }

  getAlarms(): Observable<Alarm[]> {
    return this.alarms.asObservable();
  }
  getAlarmHistory(): Observable<Alarm[]> {
    return this.alarmHistory.asObservable();
  }
  async fetchAlarmHistory(serverId?: number): Promise<Alarm[]> {
    try {
      const params = serverId != null ? `?serverId=${serverId}` : '';
      const result = await this.http
        .get<Alarm[]>(`${this.OPCUA_SERVER_BASE}/alarms/history${params}`)
        .toPromise();
      if (result) {
        this.alarmHistory.next(result);
      }
      return result ?? [];
    } catch (error) {
      console.error('Alarm history fetch failed:', error);
      return [];
    }
  }

  getConnectionStatus(): Observable<boolean> {
    return this.connectionStatus.asObservable();
  }
  

  // ============= Server Management APIs =============
  
  async addServer(name: string, endpoint: string): Promise<ServerInfo | null> {
    try {
      const response = await this.http.post<{ server: ServerInfo }>(`${this.OPCUA_SERVER_BASE}/servers`, { name, endpoint }).toPromise();
      if (response?.server) {
        const serverWithConnected = {
          ...response.server,
          connected: response.server.status === 'connected'
        };
        // ✅ Refresh servers after adding
        await this.refreshServers();
        return serverWithConnected;
      }
      return null;
    } catch (error) {
      console.error('Failed to add server:', error);
      return null;
    }
  }

  async removeServer(serverId: number): Promise<boolean> {
    try {
      await this.http.delete(`${this.OPCUA_SERVER_BASE}/servers/${serverId}`).toPromise();
      // ✅ Refresh servers after removal
      await this.refreshServers();
      return true;
    } catch (error) {
      console.error('Failed to remove server:', error);
      return false;
    }
  }

  async updateServer(serverId: number, name: string, endpoint: string): Promise<boolean> {
    try {
      await this.http.put(`${this.OPCUA_SERVER_BASE}/servers/${serverId}`, { name, endpoint }).toPromise();
      // ✅ Refresh servers after update
      await this.refreshServers();
      return true;
    } catch (error) {
      console.error('Failed to update server:', error);
      return false;
    }
  }

  async writeTag(serverIdOrName: number | string, tagName: string, value: any): Promise<WriteResult> {
    try {
      let serverId: number;
      if (typeof serverIdOrName === 'string') {
        const servers = this.servers.getValue();
        const server = servers.find(s => s.name === serverIdOrName);
        if (!server) {
          return { success: false, error: `Server ${serverIdOrName} not found` };
        }
        serverId = server.id;
      } else {
        serverId = serverIdOrName;
      }
      
      const answer: any = await this.http.post(`${this.OPCUA_SERVER_BASE}/write`, { serverId, tag: tagName, value }).toPromise();
      // The backend answers 200 with { success: false, error } when the server refuses the write.
      if (answer && answer.success === false) {
        return { success: false, error: answer.error || 'The server did not accept the write' };
      }
      return { success: true };
    } catch (err: any) {
      console.error('Write failed:', err);
      return { success: false, error: err.message || 'Write failed' };
    }
  }

  async acknowledgeAlarm(alarmId: string, comment: string = ''): Promise<boolean> {
    try {
      // Alarm ids are base64 text and can contain "/" and "+", so they must be encoded to go in the address.
      const answer: any = await this.http.post(`${this.OPCUA_SERVER_BASE}/alarms/${encodeURIComponent(alarmId)}/acknowledge`, { comment }).toPromise();
      return !(answer && answer.success === false);
    } catch (error) {
      return false;
    }
  }
// ---- the log (sqlite) of the backend: the events and alarms of the Log Viewer, and the setup of the logging ----

  /** The events and alarms of the log, newest first; null when the backend could not be read. */
  async getLogEvents(params: { limit?: number; offset?: number; since?: string; until?: string; kind?: string; text?: string } = {}): Promise<{ total: number; events: any[] } | null> {
    try {
      const query = Object.entries(params).filter(([, v]) => v !== undefined && v !== '').map(([k, v]) => `${k}=${encodeURIComponent(String(v))}`).join('&');
      const answer = await this.http.get<{ total: number; events: any[] }>(`${this.OPCUA_SERVER_BASE}/log/events${query ? '?' + query : ''}`).toPromise();
      return answer && Array.isArray(answer.events) ? answer : null;
    } catch (error) {
      return null;
    }
  }

  /** The setup of the logging: { tags: [...], triggers: [{ LOG_TRIGGER_ID, TRIGGER_OPTIONS, ... }] }; null when it could not be read. */
  async getLogConfig(): Promise<{ tags: string[]; triggers: any[] } | null> {
    try {
      return (await this.http.get<{ tags: string[]; triggers: any[] }>(`${this.OPCUA_SERVER_BASE}/log/config`).toPromise()) ?? null;
    } catch (error) {
      return null;
    }
  }

  /** Sends a new setup of the logging (tags to log and their triggers); the answer says whether the backend took it. */
  async setLogConfig(config: { tags: string[]; triggers: any[] }): Promise<{ success: boolean; error?: string }> {
    try {
      const answer: any = await this.http.put(`${this.OPCUA_SERVER_BASE}/log/config`, config).toPromise();
      return { success: answer?.success !== false };
    } catch (error: any) {
      return { success: false, error: error?.error?.error || error?.message || 'The setup was not accepted' };
    }
  }

  /** ON_DEMAND trigger: logs the current value of the tags now. */
  async logOnDemand(tags?: string[]): Promise<{ success: boolean; logged?: number; skipped?: number; error?: string }> {
    try {
      const answer: any = await this.http.post(`${this.OPCUA_SERVER_BASE}/log/demand`, tags ? { tags } : {}).toPromise();
      return { success: answer?.success !== false, logged: answer?.logged, skipped: answer?.skipped };
    } catch (error: any) {
      return { success: false, error: error?.error?.error || error?.message || 'Could not log on demand' };
    }
  }

  async getTagHistory(serverIdOrName: number | string, tagName: string, hours: number = 24): Promise<any[]> {
    try {
      let serverId: number;
      if (typeof serverIdOrName === 'string') {
        const servers = this.servers.getValue();
        const server = servers.find(s => s.name === serverIdOrName);
        if (!server) {
          return [];
        }
        serverId = server.id;
      } else {
        serverId = serverIdOrName;
      }
      
      const response = await this.http.get(`${this.OPCUA_SERVER_BASE}/history/${serverId}/${tagName}/${hours}`).toPromise();
      return response as any[];
    } catch (error) {
      console.error('History fetch failed:', error);
      return [];
    }
    
  }
  
/**
 * Browse the OPC UA address space for one or all servers.
 * This is a live call to the backend, not a cache read.
 *
 * @param serverId optional — omit to browse every connected server
 * @param nodeId   starting node; default is the Objects folder ("i=85")
 * @param maxDepth recursion depth limit
 */
async browseTags(
  serverId?: number,
  nodeId: string = 'i=85',
  maxDepth: number = 5
): Promise<BrowseTag[]> {
 
  try {
    const params = new URLSearchParams();
     console.log("getTagsAlarams:browseTags:", params)
    if (serverId != null) params.set('serverId', String(serverId));
    if (nodeId) params.set('nodeId', nodeId);
    if (maxDepth != null) params.set('maxDepth', String(maxDepth));

    const url = `${this.OPCUA_SERVER_BASE}/browse-tags?${params.toString()}`;
    const result = await this.http.get<BrowseTag[]>(url).toPromise();
    console.log("getTagsAlarams:result:", result)
    return result ?? [];
  } catch (error) {
    console.error('Browse failed:', error);
    return [];
  }
}

/**
 * Ask the OPC UA server to re-emit all currently active alarms.
 * Triggers ConditionRefresh on the backend. After this returns,
 * the next /alarms poll will contain the fresh list.
 *
 * @param serverId optional — omit to refresh every connected server
 */
async refreshAlarms(serverId?: number): Promise<{
  success: boolean;
  alarms?: Alarm[];
  results?: any[];
}> {
  try {
    const body = serverId != null ? { serverId } : {};
    const result = await this.http
      .post<{ success: boolean; alarms?: Alarm[]; results?: any[] }>(
        `${this.OPCUA_SERVER_BASE}/alarms/refresh`,
        body
      )
      .toPromise();
    return result ?? { success: false };
  } catch (error) {
    console.error('Alarm refresh failed:', error);
    return { success: false };
  }
}
  requestNotificationPermission(): void {
    if ('Notification' in window) {
      Notification.requestPermission();
    }
  }
}