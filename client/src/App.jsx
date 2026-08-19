import { useState } from "react";
import UrlForm from "./components/UrlForm.jsx";
import ResultTicket from "./components/ResultTicket.jsx";
import HistoryList from "./components/HistoryList.jsx";
import "./App.css";
import "./components/components.css";

function App() {
  const [history, setHistory] = useState([]);
  const [latest, setLatest] = useState(null);

  const handleNewShortUrl = (data) => {
    setLatest(data);
    setHistory((prev) => [data, ...prev.filter((item) => item.shortCode !== data.shortCode)]);
  };

  return (
    <div className="page">
      <header className="hero">
        <span className="eyebrow">chr(∞) → chr(7)</span>
        <h1>Snip</h1>
        <p className="tagline">Paste a long link. Get a short one back. Every time.</p>
      </header>

      <UrlForm onSuccess={handleNewShortUrl} />

      {latest && <ResultTicket data={latest} />}

      {history.length > 1 && <HistoryList items={history.slice(1)} />}

      <footer className="footer">
        <span>Built with the MERN stack</span>
      </footer>
    </div>
  );
}

export default App;
