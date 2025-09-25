import 'reflect-metadata';
import React from 'react';
import ReactDOM from 'react-dom/client';
import './index.scss';
import { App } from './view/app';

const root = ReactDOM.createRoot(
  document.getElementById('root') as HTMLElement
);
root.render(
  // NOTE: StrictMode double renders components
  // <React.StrictMode>
  <App />
  // </React.StrictMode>
);
