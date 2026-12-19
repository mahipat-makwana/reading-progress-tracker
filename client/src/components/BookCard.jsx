import { CheckCircle2, Pencil, Trash2 } from 'lucide-react';

export default function BookCard({ book, onEdit, onDelete, onQuickUpdate }) {
  const progress =
    typeof book.progress === 'number'
      ? book.progress
      : book.totalPages > 0
        ? Math.min(100, Math.round((book.pagesRead / book.totalPages) * 100))
        : 0;

  const isCompleted = book.pagesRead >= book.totalPages;
  const status = book.pagesRead === 0 ? 'Not Started' : isCompleted ? 'Completed' : 'Reading';
  const statusClass =
    status === 'Completed'
      ? 'status-completed'
      : status === 'Reading'
        ? 'status-reading'
        : 'status-not-started';

  const pagesLeft = Math.max(0, book.totalPages - book.pagesRead);

  return (
    <article className="book-card">
      <div className="book-card-top">
        <div>
          <h3 className="book-title">{book.title}</h3>
          <p className="book-author">by {book.author}</p>
        </div>
        <span className={`status-badge ${statusClass}`}>{status}</span>
      </div>

      <div className="progress-section">
        <div className="progress-meta">
          <span className="pages-text">
            <strong>{book.pagesRead}</strong> / {book.totalPages} pages
          </span>
          <span className={`progress-percent ${isCompleted ? 'is-complete' : ''}`}>{progress}%</span>
        </div>

        <div
          className="progress-track"
          role="progressbar"
          aria-valuenow={progress}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label={`${book.title} reading progress`}
        >
          <div
            className={`progress-fill ${isCompleted ? 'is-complete' : ''}`}
            style={{ width: `${progress}%` }}
          />
        </div>

        <span className="book-remaining">
          {isCompleted ? (
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, color: 'var(--success)' }}>
              <CheckCircle2 size={13} /> Finished reading
            </span>
          ) : (
            `${pagesLeft} page${pagesLeft === 1 ? '' : 's'} remaining`
          )}
        </span>
      </div>

      <div className="book-actions">
        <div className="quick-actions">
          {!isCompleted && (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => onQuickUpdate(book, Math.min(book.totalPages, book.pagesRead + 10))}
              title="Add 10 pages read"
            >
              +10 pg
            </button>
          )}
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => onEdit(book)}
          >
            <Pencil size={14} />
            <span>Edit</span>
          </button>
        </div>

        <button
          type="button"
          className="btn btn-danger-ghost btn-sm"
          onClick={() => onDelete(book)}
          aria-label={`Delete ${book.title}`}
        >
          <Trash2 size={14} />
          <span>Delete</span>
        </button>
      </div>
    </article>
  );
}
