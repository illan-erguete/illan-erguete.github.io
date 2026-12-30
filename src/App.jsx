import './App.css';
import { useEffect, useRef, useState } from 'react';

const sandboxDocument = `<!doctype html>
<html>
<body>
<script>
  const send = (type, value) => parent.postMessage({ source: 'js-sandbox', type, value }, '*');

  ['log', 'info', 'warn', 'error'].forEach((level) => {
    console[level] = (...args) => {
      send('console', { level, value: args.map(formatValue).join(' ') });
    };
  });

  window.onerror = (message) => send('error', String(message));

  function formatValue(value) {
    if (typeof value === 'undefined') return 'undefined';
    if (typeof value === 'string') return value;
    if (typeof value === 'function') return value.toString();
    try { return JSON.stringify(value, null, 2); }
    catch { return String(value); }
  }

  window.addEventListener('message', async (event) => {
    if (event.source !== parent || event.data?.source !== 'js-terminal') return;

    try {
      const AsyncFunction = Object.getPrototypeOf(async function () {}).constructor;
      const code = event.data.code;
      const result = await new AsyncFunction(
        'return await eval(' + JSON.stringify(code) + ');'
      )();

      if (typeof result !== 'undefined') {
        send('result', formatValue(result));
      }
    } catch (error) {
      send('error', error.name + ': ' + error.message);
    }
  });
</script>
</body>
</html>`;

function App() {
  const [input, setInput] = useState('');
  const [history, setHistory] = useState([]);
  const [commandHistory, setCommandHistory] = useState([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const sandboxRef = useRef(null);
  const terminalEndRef = useRef(null);

  useEffect(() => {
    const handleMessage = (event) => {
      if (event.source !== sandboxRef.current?.contentWindow) return;
      if (event.data?.source !== 'js-sandbox') return;

      if (event.data.type === 'console') {
        setHistory((lines) => [...lines, {
          kind: event.data.value.level,
          text: event.data.value.value,
        }]);
      } else {
        setHistory((lines) => [...lines, {
          kind: event.data.type,
          text: event.data.value,
        }]);
      }
    };

    window.addEventListener('message', handleMessage);
    return () => window.removeEventListener('message', handleMessage);
  }, []);

  useEffect(() => {
    if (typeof terminalEndRef.current?.scrollIntoView === 'function') {
      terminalEndRef.current.scrollIntoView({ block: 'nearest' });
    }
  }, [history]);

  const runCode = () => {
    const code = input.trim();
    if (!code) return;

    setHistory((lines) => [...lines, { kind: 'command', text: code }]);
    setCommandHistory((commands) => [...commands, code]);
    setHistoryIndex(-1);
    setInput('');
    sandboxRef.current?.contentWindow.postMessage(
      { source: 'js-terminal', code }, '*'
    );
  };

  const handleKeyDown = (event) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      runCode();
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      if (commandHistory.length === 0) return;
      const nextIndex = historyIndex === -1
        ? commandHistory.length - 1
        : Math.max(0, historyIndex - 1);
      setHistoryIndex(nextIndex);
      setInput(commandHistory[nextIndex]);
    } else if (event.key === 'ArrowDown') {
      event.preventDefault();
      if (historyIndex === -1) return;
      const nextIndex = historyIndex + 1;
      if (nextIndex >= commandHistory.length) {
        setHistoryIndex(-1);
        setInput('');
      } else {
        setHistoryIndex(nextIndex);
        setInput(commandHistory[nextIndex]);
      }
    }
  };

  const clearTerminal = () => setHistory([]);

  return (
    <div className="app-shell">
      <header className="site-header">
        <a className="brand" href="#main" aria-label="JavaScript Lab home">
          <span className="brand-mark">JS</span>
          <span>JavaScript Lab</span>
        </a>

        <nav className="menu-bar" aria-label="Main navigation">
          <a href="#terminal">Terminal</a>
          <a href="https://github.com/illan-erguete/" target="_blank" rel="noreferrer">GitHub</a>
          <a href="https://www.linkedin.com/in/illan-erguete/" target="_blank" rel="noreferrer">LinkedIn</a>
        </nav>
      </header>

      <main id="main" className="main-content">
        <section id="terminal" className="terminal-section" aria-labelledby="terminal-title">
          <div className="terminal-heading">
            <div>
              <p className="eyebrow">SANDBOX / JAVASCRIPT</p>
              <h1 id="terminal-title">Interactive terminal</h1>
            </div>
            <button className="clear-button" type="button" onClick={clearTerminal}>Clear</button>
          </div>

          <div className="terminal" role="region" aria-label="JavaScript terminal">
            <div className="terminal-toolbar">
              <div className="window-controls" aria-hidden="true">
                <span></span><span></span><span></span>
              </div>
              <span className="terminal-status">sandboxed process</span>
            </div>

            <div className="terminal-output" aria-live="polite">
              {history.length === 0 && (
                <p className="welcome-message">
                  <span className="muted">// Ready.</span><br />
                  Try <span className="example-code">console.log("Hello, world")</span>
                </p>
              )}
              {history.map((line, index) => (
                <div className={`output-line ${line.kind}`} key={`${index}-${line.text}`}>
                  {line.kind === 'command' ? (
                    <>
                      <span className="prompt">&gt;</span>
                      <pre>{line.text}</pre>
                    </>
                  ) : (
                    <pre>{line.text}</pre>
                  )}
                </div>
              ))}
              <div className="input-line">
                <label htmlFor="terminal-input" className="prompt">&gt;</label>
                <input
                  id="terminal-input"
                  value={input}
                  onChange={(event) => setInput(event.target.value)}
                  onKeyDown={handleKeyDown}
                  aria-label="Terminal command input"
                  placeholder="Enter JavaScript"
                  autoComplete="off"
                  spellCheck="false"
                />
              </div>
              <div ref={terminalEndRef} />
            </div>
          </div>
        </section>

        <iframe
          ref={sandboxRef}
          title="JavaScript execution sandbox"
          className="sandbox-frame"
          srcDoc={sandboxDocument}
          sandbox="allow-scripts"
        />
      </main>
    </div>
  );
}

export default App;
