function HistoryList({ items }) {
  return (
    <div className="history">
      <span className="history-label">Earlier this session</span>
      <ul>
        {items.map((item) => (
          <li key={item.shortCode}>
            <a href={item.shortUrl} target="_blank" rel="noopener noreferrer">
              {item.shortUrl.replace(/^https?:\/\//, "")}
            </a>
            <span className="history-original">{item.originalUrl}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default HistoryList;
