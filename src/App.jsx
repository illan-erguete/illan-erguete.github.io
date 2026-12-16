import './App.css';

function ErgueteLinks() {
  return (<div className="ErgueteLinks">
      <a href="https://illan-erguete.github.io">Illan Erguete Home Page</a>
      <a href="https://github.com/illan-erguete/">GitHub Repositories</a>
      <a href="https://www.linkedin.com/in/illan-erguete/">LinkedIn Profile</a>
      
    </div>)


}

function App() {
  return (
    <body>
    <h1>Codespaces React Test Project</h1>  
    <div className="App">
      <header className="App-header">
        <img src="Octocat.png" className="App-logo" alt="logo" />
        <p>
          <ErgueteLinks/>
        </p>
        <p>
          <a
            className="App-link"
            href="https://reactjs.org"
            target="_blank"
            rel="noopener noreferrer"
          >
            Learn React
          </a>
        </p>
      </header>
    </div>
    </body>
  );
}

export default App;
