/**
 * useElectron — React hook that safely wraps the window.nexora IPC bridge.
 * Works in both browser (dev) and Electron desktop contexts.
 */

export const isDesktop = typeof window !== 'undefined' && !!(window as any).nexora;

export function useElectron() {
  const nx = (window as any).nexora;

  return {
    isDesktop,
    // App info
    getVersion: () => isDesktop ? nx.getVersion() : Promise.resolve('1.0.0 (web)'),
    getPlatform: () => isDesktop ? nx.getPlatform() : Promise.resolve('web'),

    // Config store
    store: {
      get: (key: string) => isDesktop ? nx.store.get(key) : Promise.resolve(null),
      set: (key: string, value: any) => isDesktop ? nx.store.set(key, value) : Promise.resolve(true),
      getAll: () => isDesktop ? nx.store.getAll() : Promise.resolve({})
    },

    // Backend
    backend: {
      isReady: () => isDesktop ? nx.backend.isReady() : Promise.resolve(true),
      getPort: () => isDesktop ? nx.backend.getPort() : Promise.resolve(8000),
      getUrl: () => isDesktop ? nx.backend.getUrl() : Promise.resolve('http://localhost:8000'),
      restart: () => isDesktop ? nx.backend.restart() : Promise.resolve(true),
      onLog: (cb: (msg: string) => void) => isDesktop ? nx.backend.onLog(cb) : undefined,
      onStatus: (cb: (status: string) => void) => isDesktop ? nx.backend.onStatus(cb) : undefined
    },

    // Ollama
    ollama: {
      check: () => isDesktop
        ? nx.ollama.check()
        : fetch('/api/v1/models/').then(r => r.json()).then(d => ({ online: d.is_ollama_online, url: 'http://localhost:11434' })).catch(() => ({ online: false, url: '' }))
    },

    // Window controls
    window: {
      minimize: () => isDesktop ? nx.window.minimize() : undefined,
      maximize: () => isDesktop ? nx.window.maximize() : undefined,
      close: () => isDesktop ? nx.window.close() : undefined,
      isMaximized: () => isDesktop ? nx.window.isMaximized() : Promise.resolve(false)
    },

    // Native file dialog
    dialog: {
      openFile: () => isDesktop ? nx.dialog.openFile() : Promise.resolve({ canceled: true, filePaths: [] })
    },

    // Shell
    shell: {
      openExternal: (url: string) => isDesktop ? nx.shell.openExternal(url) : window.open(url, '_blank')
    },

    // Theme
    theme: {
      set: (t: string) => isDesktop ? nx.theme.set(t) : undefined
    },

    // Menu events
    onMenuEvent: (event: string, cb: (...args: any[]) => void) => {
      if (isDesktop) nx.onMenuEvent(event, cb);
    },

    // Wizard
    wizard: {
      complete: (config: any) => isDesktop ? nx.wizard.complete(config) : Promise.resolve(),
      onDone: (cb: (config: any) => void) => { if (isDesktop) nx.wizard.onDone(cb); }
    }
  };
}
