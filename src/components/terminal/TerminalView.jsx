import sandboxDocument from './terminalSandbox';

function TerminalView({
  input,
  setInput,
  history,
  terminalEndRef,
  sandboxRef,
  alertMessage,
  closeAlert,
  handleKeyDown,
  clearTerminal,
}) {
  return (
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

      <iframe
        ref={sandboxRef}
        title="JavaScript execution sandbox"
        className="sandbox-frame"
        srcDoc={sandboxDocument}
        sandbox="allow-scripts"
      />

      {alertMessage !== null && (
        <div className="alert-backdrop" role="presentation" onClick={closeAlert}>
          <div
            className="alert-dialog"
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="alert-title"
            aria-describedby="alert-message"
            onClick={(event) => event.stopPropagation()}
          >
            <p className="alert-eyebrow">JAVASCRIPT ALERT</p>
            <h2 id="alert-title">Sandbox message</h2>
            <p id="alert-message">{alertMessage}</p>
            <button type="button" onClick={closeAlert} autoFocus>OK</button>
          </div>
        </div>
      )}
    </section>
  );
}

export default TerminalView;
