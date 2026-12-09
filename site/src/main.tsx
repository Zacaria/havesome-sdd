import { createRoot } from 'react-dom/client';
import '@fontsource/big-shoulders-display/900';
import '@fontsource/jetbrains-mono/400';
import '@fontsource/jetbrains-mono/700';
import '@fontsource/unbounded/300';
import './style.css';
import { App } from './App';

createRoot(document.getElementById('root')!).render(<App />);
