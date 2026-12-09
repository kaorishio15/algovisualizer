import { ThemeProvider } from './constants/ThemeContext';
import AlgorithmVisualizer from './components/AlgorithmVisualizer';

export default function App() {
  return (
    <ThemeProvider>
      <AlgorithmVisualizer />
    </ThemeProvider>
  );
}
