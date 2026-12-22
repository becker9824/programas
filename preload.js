// Puente entre la página y Windows (solo lo necesario): menús nativos y las órdenes del menú de arriba.
const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('pcNativo', {
  // Muestra un menú de Windows y responde con el número de la opción elegida (o -1)
  menu: items => ipcRenderer.invoke('menu', items),
  confirmar: (texto, botones, cuidado) => ipcRenderer.sendSync('confirmar', texto, botones, cuidado),
  secciones: items => ipcRenderer.send('secciones', items),
  alPedir: fn => ipcRenderer.on('orden', (e, orden, dato) => fn(String(orden), dato)),
});
