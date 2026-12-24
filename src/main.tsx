import React from 'react';
import { createRoot } from 'react-dom/client';
import App from './App';
import './styles/fonts.css';
import './styles/studio.css';
import './styles/paper.css';
import './styles/home.css';
createRoot(document.getElementById('root')!).render(<React.StrictMode><App/></React.StrictMode>);
