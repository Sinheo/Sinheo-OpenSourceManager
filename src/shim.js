'use strict';
// Tauri bridge: exposes the same window.api surface the Electron preload
// provided, so app.js is shared unchanged between the two editions.
// All real work (GitHub API, downloads, files, token) happens in Rust.
(function () {
  const core = window.__TAURI__.core;
  const event = window.__TAURI__.event;
  const invoke = core.invoke;
  window.api = {
    loadData: () => invoke('load_data'),
    saveData: (data) => invoke('save_data', { data }),
    exportData: (data) => invoke('export_data', { data }),
    importData: () => invoke('import_data'),
    parseGithub: (input) => invoke('parse_github', { input }),
    tokenStatus: () => invoke('token_status'),
    setToken: (token) => invoke('set_token', { token }),
    pickFolder: () => invoke('pick_folder'),
    openPath: (p) => invoke('open_path', { path: p }),
    openExternal: (url) => invoke('open_external', { url }),
    tutorialTitle: (url) => invoke('tutorial_title', { url }),
    download: (opts) => invoke('download_file', { opts }),
    cancelDownload: (id) => invoke('cancel_download', { id }),
    onDownloadProgress: (cb) => { event.listen('download:progress', (e) => cb(e.payload)); },
    setLanguage: (lang) => invoke('set_language', { lang }),
    onLanguageSet: (cb) => { event.listen('language:set', (e) => cb(e.payload)); },
    onMenuAction: (cb) => { event.listen('menu:action', (e) => cb(e.payload)); },
  };
})();
