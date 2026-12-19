import { useState } from 'react';
import { Plus } from 'lucide-react';
import toast from 'react-hot-toast';

export default function BookForm({ onAddBook }) {
  const [title, setTitle] = useState('');
  const [author, setAuthor] = useState('');
  const [totalPages, setTotalPages] = useState('');
  const [pagesRead, setPagesRead] = useState('0');
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  const parsedTotal = Number(totalPages);
  const parsedRead = pagesRead === '' ? 0 : Number(pagesRead);
  const previewPercent =
    Number.isInteger(parsedTotal) &&
    parsedTotal > 0 &&
    Number.isInteger(parsedRead) &&
    parsedRead >= 0 &&
    parsedRead <= parsedTotal
      ? Math.round((parsedRead / parsedTotal) * 100)
      : 0;

  function validate() {
    const nextErrors = {};
    const cleanTitle = title.trim();
    const cleanAuthor = author.trim();

    if (!cleanTitle) {
      nextErrors.title = 'Book title is required.';
    }
    if (!cleanAuthor) {
      nextErrors.author = 'Author name is required.';
    }

    if (totalPages === '' || !Number.isInteger(parsedTotal) || parsedTotal <= 0) {
      nextErrors.totalPages = 'Must be a whole number greater than 0.';
    }

    if (pagesRead !== '' && (!Number.isInteger(parsedRead) || parsedRead < 0)) {
      nextErrors.pagesRead = 'Cannot be negative (whole numbers only).';
    } else if (
      Number.isInteger(parsedTotal) &&
      parsedTotal > 0 &&
      Number.isInteger(parsedRead) &&
      parsedRead > parsedTotal
    ) {
      nextErrors.pagesRead = 'Cannot exceed total pages.';
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  function clearFieldError(field) {
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!validate()) {
      toast.error('Please fix the highlighted fields before adding the book.');
      return;
    }

    setSubmitting(true);
    try {
      await onAddBook({
        title: title.trim(),
        author: author.trim(),
        totalPages: parsedTotal,
        pagesRead: parsedRead,
      });
      setTitle('');
      setAuthor('');
      setTotalPages('');
      setPagesRead('0');
      setErrors({});
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <section className="panel" aria-labelledby="add-book-heading">
      <div className="panel-header">
        <div>
          <h2 id="add-book-heading">
            <Plus size={19} />
            Add a New Book
          </h2>
          <p className="panel-subtitle">Track a book you are reading or plan to start soon.</p>
        </div>
      </div>

      <form onSubmit={handleSubmit} noValidate>
        <div className="book-form-grid">
          <div className="field">
            <label htmlFor="book-title">Book Title</label>
            <input
              id="book-title"
              type="text"
              placeholder="e.g. Atomic Habits"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                clearFieldError('title');
              }}
              className={errors.title ? 'input-invalid' : ''}
              required
            />
            {errors.title && <span className="field-error">{errors.title}</span>}
          </div>

          <div className="field">
            <label htmlFor="book-author">Author Name</label>
            <input
              id="book-author"
              type="text"
              placeholder="e.g. James Clear"
              value={author}
              onChange={(e) => {
                setAuthor(e.target.value);
                clearFieldError('author');
              }}
              className={errors.author ? 'input-invalid' : ''}
              required
            />
            {errors.author && <span className="field-error">{errors.author}</span>}
          </div>

          <div className="field">
            <label htmlFor="book-total-pages">Total Pages</label>
            <input
              id="book-total-pages"
              type="number"
              min="1"
              step="1"
              placeholder="320"
              value={totalPages}
              onChange={(e) => {
                setTotalPages(e.target.value);
                clearFieldError('totalPages');
                clearFieldError('pagesRead');
              }}
              className={errors.totalPages ? 'input-invalid' : ''}
              required
            />
            {errors.totalPages && <span className="field-error">{errors.totalPages}</span>}
          </div>

          <div className="field">
            <label htmlFor="book-pages-read">Pages Read</label>
            <input
              id="book-pages-read"
              type="number"
              min="0"
              step="1"
              placeholder="0"
              value={pagesRead}
              onChange={(e) => {
                setPagesRead(e.target.value);
                clearFieldError('pagesRead');
              }}
              className={errors.pagesRead ? 'input-invalid' : ''}
              required
            />
            {errors.pagesRead && <span className="field-error">{errors.pagesRead}</span>}
          </div>
        </div>

        <div className="form-footer">
          <div className="form-preview">
            <div className="form-preview-label">
              <span>Starting progress</span>
              <span>{previewPercent}%</span>
            </div>
            <div className="progress-track" aria-hidden="true">
              <div
                className={`progress-fill ${previewPercent === 100 ? 'is-complete' : ''}`}
                style={{ width: `${previewPercent}%` }}
              />
            </div>
          </div>

          <button type="submit" className="btn btn-primary" disabled={submitting}>
            <Plus size={16} />
            <span>{submitting ? 'Saving...' : 'Add Book'}</span>
          </button>
        </div>
      </form>
    </section>
  );
}
