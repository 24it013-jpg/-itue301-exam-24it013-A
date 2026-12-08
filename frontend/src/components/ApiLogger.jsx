import { useEffect, useState } from 'react';
import { subscribe, getEntries, clearEntries } from '../utils/apiLogger.js';

// Small floating panel that shows every API call the app makes.
function methodClass(method) {
  return 'api-method api-' + method.toLowerCase();
}

function ApiLogger() {
  const [entries, setEntries] = useState(getEntries());
  const [open, setOpen] = useState(false);

  useEffect(() => subscribe(setEntries), []);

  return (
    <div className="api-logger">
      <button className="api-logger-toggle" onClick={() => setOpen((prev) => !prev)}>
        {open ? 'Hide API calls' : `API calls${entries.length ? ` (${entries.length})` : ''}`}
      </button>

      {open && (
        <div className="api-logger-panel">
          <div className="api-logger-head">
            <strong>API Activity</strong>
            <button className="btn btn-outline btn-small" onClick={clearEntries}>
              Clear
            </button>
          </div>

          {entries.length === 0 ? (
            <p className="info">No API calls yet. Use the app and they will appear here.</p>
          ) : (
            <ul className="api-logger-list">
              {entries.map((entry) => (
                <li key={entry.id} className="api-logger-item">
                  <span className={methodClass(entry.method)}>{entry.method}</span>
                  <span className="api-path">{entry.path}</span>
                  <span className={entry.ok ? 'api-status ok' : 'api-status bad'}>
                    {entry.status}
                  </span>
                  {entry.cache && <span className="api-cache">{entry.cache}</span>}
                  <span className="api-time">{entry.timeMs}ms</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}

export default ApiLogger;
