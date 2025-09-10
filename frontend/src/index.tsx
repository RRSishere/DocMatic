// DocMatic/frontend/src/index.tsx
import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.css'; 
import App from './App.tsx'; 


// Use a type assertion to tell TypeScript that 'root' element will not be null
const rootElement = document.getElementById('root');
if (!rootElement) throw new Error('Failed to find the root element'); // Good practice for robustness

const root = ReactDOM.createRoot(rootElement);
root.render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);

