import Menu from './Menu';

function Header() {
  return (
    <header className="site-header">
      <a className="brand" href="#main" aria-label="JavaScript Lab home">
        <span className="brand-mark">JS</span>
        <span>JavaScript Lab</span>
      </a>

      <Menu />
    </header>
  );
}

export default Header;
