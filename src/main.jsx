import React from 'react';
import { createRoot } from 'react-dom/client';
import '@fontsource/hind-siliguri/bengali-400.css';
import '@fontsource/hind-siliguri/bengali-500.css';
import '@fontsource/hind-siliguri/bengali-600.css';
import '@fontsource/hind-siliguri/latin-400.css';
import '@fontsource/hind-siliguri/latin-500.css';
import '@fontsource/hind-siliguri/latin-600.css';
import '@fontsource/noto-serif-bengali/bengali-600.css';
import '@fontsource/noto-serif-bengali/latin-600.css';
import '@fontsource/scheherazade-new/arabic-400.css';
import './styles.css';
import App from './App.jsx';

createRoot(document.getElementById('root')).render(<App />);
