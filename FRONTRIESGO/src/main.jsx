import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';

// NO importes AdminLTE aquí, causa conflictos con el Login
// Los estilos de AdminLTE se cargarán solo en el Dashboard

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);