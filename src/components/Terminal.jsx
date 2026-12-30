import useTerminal from './terminal/useTerminal';
import TerminalView from './terminal/TerminalView';

function Terminal() {
  const terminal = useTerminal();

  return <TerminalView {...terminal} />;
}

export default Terminal;
