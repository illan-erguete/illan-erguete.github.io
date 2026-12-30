import './App.css';
import Header from './components/Header';
import Terminal from './components/Terminal';

function App() {
  return (
    <div className="app-shell">
      <Header />

      <main id="main" className="main-content">
        <Terminal />
      </main>
    </div>
  );
}

export default App;
