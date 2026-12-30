const sandboxDocument = `<!doctype html>
<html>
<body>
<script>
  // Send sandbox output back to the React terminal using a tagged message.
  // The source tag lets the parent ignore messages from unrelated frames.
  const send = (type, value) => parent.postMessage({ source: 'js-sandbox', type, value }, '*');

  // Replace common console methods so their output appears in the terminal.
  // Each argument is converted to text and joined with spaces.
  ['log', 'info', 'warn', 'error'].forEach((level) => {
    console[level] = (...args) => {
      send('console', { level, value: args.map(formatValue).join(' ') });
    };
  });

  // Emulate browser alerts inside the React window instead of opening a browser dialog.
  window.alert = (message) => {
    send('alert', String(message));
  };

  // Report uncaught browser errors produced by code running in the sandbox.
  window.onerror = (message) => send('error', String(message));

  // Convert JavaScript values into readable terminal text.
  // Strings stay unchanged, while objects are pretty-printed as JSON.
  function formatValue(value) {
    if (typeof value === 'undefined') return 'undefined';
    if (typeof value === 'string') return value;
    if (typeof value === 'function') return value.toString();
    try { return JSON.stringify(value, null, 2); }
    catch { return String(value); }
  }

  // Listen only for execution requests sent by the React terminal.
  window.addEventListener('message', async (event) => {
    if (event.source !== parent || event.data?.source !== 'js-terminal') return;

    try {
      // AsyncFunction allows the sandbox to execute JavaScript as async code.
      const AsyncFunction = Object.getPrototypeOf(async function () {}).constructor;
      const code = event.data.code;

      // Evaluate the submitted code and return its final value, if any.
      // JSON.stringify safely preserves quotes and line breaks in the code.
      const result = await new AsyncFunction(
        'return await eval(' + JSON.stringify(code) + ');'
      )();

      if (typeof result !== 'undefined') {
        send('result', formatValue(result));
      }
    } catch (error) {
      // Display syntax and runtime errors in the same terminal output area.
      send('error', error.name + ': ' + error.message);
    }
  });
</script>
</body>
</html>`;

export default sandboxDocument;
