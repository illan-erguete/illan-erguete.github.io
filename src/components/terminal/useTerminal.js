import { useEffect, useRef, useState } from 'react';

function useTerminal() {
  // Store the text currently entered in the terminal input.
  const [input, setInput] = useState('');

  // Store commands and their results for rendering in the terminal window.
  const [history, setHistory] = useState([]);

  // Store the text for the main-window alert dialog opened by alert().
  const [alertMessage, setAlertMessage] = useState(null);

  // Keep successful submitted commands separate so the arrow keys can revisit them.
  const [commandHistory, setCommandHistory] = useState([]);
  const [historyIndex, setHistoryIndex] = useState(-1);

  // Point to the hidden sandbox iframe and the last terminal output element.
  const sandboxRef = useRef(null);
  const terminalEndRef = useRef(null);

  useEffect(() => {
    // Convert sandbox messages into terminal history entries.
    const handleMessage = (event) => {
      // Ignore messages that did not originate from this terminal's iframe.
      if (event.source !== sandboxRef.current?.contentWindow) return;

      // Ignore messages that do not belong to the JavaScript sandbox protocol.
      if (event.data?.source !== 'js-sandbox') return;

      if (event.data.type === 'console') {
        setHistory((lines) => [...lines, {
          kind: event.data.value.level,
          text: event.data.value.value,
        }]);
      } else if (event.data.type === 'alert') {
        setAlertMessage(event.data.value);
      } else {
        setHistory((lines) => [...lines, {
          kind: event.data.type,
          text: event.data.value,
        }]);
      }
    };

    window.addEventListener('message', handleMessage);

    // Remove the listener when the hook is unmounted to avoid stale subscriptions.
    return () => window.removeEventListener('message', handleMessage);
  }, []);

  useEffect(() => {
    // Scroll to the latest output after a command or result is added.
    // The function guard keeps the hook compatible with test DOM implementations.
    if (typeof terminalEndRef.current?.scrollIntoView === 'function') {
      terminalEndRef.current.scrollIntoView({ block: 'nearest' });
    }
  }, [history]);

  const runCode = () => {
    const code = input.trim();
    if (!code) return;

    // Display the submitted command, then remember it for arrow-key history.
    setHistory((lines) => [...lines, { kind: 'command', text: code }]);
    setCommandHistory((commands) => [...commands, code]);
    setHistoryIndex(-1);
    setInput('');

    // Send the code to the sandbox instead of executing it in the parent page.
    sandboxRef.current?.contentWindow.postMessage(
      { source: 'js-terminal', code }, '*'
    );
  };

  const handleKeyDown = (event) => {
    // Enter executes the current input.
    if (event.key === 'Enter') {
      event.preventDefault();
      runCode();
      return;
    }

    // ArrowUp moves backward through previously submitted commands.
    if (event.key === 'ArrowUp') {
      event.preventDefault();
      if (commandHistory.length === 0) return;

      const nextIndex = historyIndex === -1
        ? commandHistory.length - 1
        : Math.max(0, historyIndex - 1);
      setHistoryIndex(nextIndex);
      setInput(commandHistory[nextIndex]);
      return;
    }

    // ArrowDown moves forward through command history and restores an empty input.
    if (event.key === 'ArrowDown') {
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

  return {
    input,
    setInput,
    history,
    terminalEndRef,
    sandboxRef,
    alertMessage,
    closeAlert: () => setAlertMessage(null),
    runCode,
    handleKeyDown,
    clearTerminal: () => setHistory([]),
  };
}

export default useTerminal;
