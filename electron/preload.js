'use strict';

const { contextBridge, ipcRenderer } = require('electron');

// ─── Nexora Desktop API exposed to renderer (React app) ──────────────────────
contextBridge.exposeInMainWorld('nexora', {
  // ── App Info ───────────────────────────────────────────────────────────────
  getVersion: () => ipcRenderer.invoke('app:getVersion'),
  getPlatform: () => ipcRenderer.invoke('app:getPlatform'),
  getPath: (name) => ipcRenderer.invoke('app:getPath', name),

  // ── Config Store ───────────────────────────────────────────────────────────
  store: {
    get: (key) => ipcRenderer.invoke('store:get', key),
    set: (key, value) => ipcRenderer.invoke('store:set', key, value),
    getAll: () => ipcRenderer.invoke('store:getAll')
  },

  // ── Backend ────────────────────────────────────────────────────────────────
  backend: {
    isReady: () => ipcRenderer.invoke('backend:isReady'),
    getPort: () => ipcRenderer.invoke('backend:getPort'),
    getUrl: () => ipcRenderer.invoke('backend:getUrl'),
    restart: () => ipcRenderer.invoke('backend:restart'),
    onLog: (cb) => ipcRenderer.on('backend:log', (_e, msg) => cb(msg)),
    onStatus: (cb) => ipcRenderer.on('backend:status', (_e, status) => cb(status))
  },

  // ── Ollama ────────────────────────────────────────────────────────────────
  ollama: {
    check: () => ipcRenderer.invoke('ollama:check')
  },

  // ── Window Controls ───────────────────────────────────────────────────────
  window: {
    minimize: () => ipcRenderer.invoke('window:minimize'),
    maximize: () => ipcRenderer.invoke('window:maximize'),
    close: () => ipcRenderer.invoke('window:close'),
    isMaximized: () => ipcRenderer.invoke('window:isMaximized')
  },

  // ── Native File Dialog ────────────────────────────────────────────────────
  dialog: {
    openFile: () => ipcRenderer.invoke('dialog:openFile')
  },

  // ── Shell ─────────────────────────────────────────────────────────────────
  shell: {
    openExternal: (url) => ipcRenderer.invoke('shell:openExternal', url)
  },

  // ── Theme ─────────────────────────────────────────────────────────────────
  theme: {
    set: (theme) => ipcRenderer.invoke('theme:set', theme)
  },

  // ── Menu Events (listen for native menu triggers) ─────────────────────────
  onMenuEvent: (event, cb) => {
    ipcRenderer.on(`menu:${event}`, (_e, ...args) => cb(...args));
  },

  // ── Setup Wizard ──────────────────────────────────────────────────────────
  wizard: {
    complete: (config) => ipcRenderer.invoke('wizard:complete', config),
    onDone: (cb) => ipcRenderer.on('wizard:done', (_e, config) => cb(config))
  },

  // ── Is Desktop Check ──────────────────────────────────────────────────────
  isDesktop: true
});
