import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { useSearch } from '../api/hooks';

const LIMIT = 20;

const STATUSES = ['todo', 'in_progress', 'review', 'done'];

export default function SearchPage() {
  const [queryInput, setQueryInput] = useState('');
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('');
  const [offset, setOffset] = useState(0);
  const { data, loading, error } = useSearch(
    query,
    status === '' ? undefined : status,
    LIMIT,
    offset
  );

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setOffset(0);
    setQuery(queryInput.trim());
  }

  return (
    <div>
      <h1>Search</h1>

      <form className="form" onSubmit={handleSubmit}>
        <div className="field">
          <label htmlFor="search-query">Query</label>
          <input
            id="search-query"
            type="text"
            maxLength={200}
            value={queryInput}
            onChange={(event) => setQueryInput(event.target.value)}
          />
        </div>
        <div className="field">
          <label htmlFor="search-status">Status</label>
          <select
            id="search-status"
            value={status}
            onChange={(event) => {
              setStatus(event.target.value);
              setOffset(0);
            }}
          >
            <option value="">All statuses</option>
            {STATUSES.map((value) => (
              <option key={value} value={value}>
                {value}
              </option>
            ))}
          </select>
        </div>
        <button className="button" type="submit">
          Search
        </button>
      </form>

      {query === '' && <div className="muted">Enter a query to search</div>}
      {(loading || (query !== '' && data === null && error === null)) && (
        <div>Loading</div>
      )}
      {error !== null && <div className="error">{error}</div>}

      {query !== '' && data !== null && data.items.length === 0 && (
        <div className="muted">No results</div>
      )}

      {data !== null && data.items.length > 0 && (
        <ul className="list">
          {data.items.map((item) => (
            <li key={item.id} className="list-item">
              <Link to={`/issues/${item.id}`}>
                <div className="row">
                  <strong>{item.title}</strong>
                  <span>{item.status}</span>
                  <span>{item.assignee === null ? 'Unassigned' : item.assignee}</span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}

      {query !== '' && (
        <div className="row">
          <button
            className="button"
            type="button"
            disabled={offset === 0}
            onClick={() => setOffset((value) => Math.max(0, value - LIMIT))}
          >
            Prev
          </button>
          <button
            className="button"
            type="button"
            disabled={data === null || offset + LIMIT >= data.total}
            onClick={() => setOffset((value) => value + LIMIT)}
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
