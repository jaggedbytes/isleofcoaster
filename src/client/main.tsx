import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Game } from './game';

const rootElement = document.getElementById('root');
if (!rootElement) throw new Error('The game root element is missing.');

createRoot(rootElement).render(
  <StrictMode>
    <Game />
  </StrictMode>,
);
