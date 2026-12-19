import { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import toast from 'react-hot-toast';

export default function EditProgressModal({ book, onClose, onSave }) {
  const [title, setTitle] = useState(book.title);
  const [author, setAuthor] = useState(book.author);
  const [totalPages, setTotalPages] = useState(String(book.totalPages));
  const [pagesRead, setPagesRead] = useState(String(book.pagesRead));
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    function onKeyDown(e) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  const parsedTotal = Number(totalPages);
  const parsedRead = Number(pagesRead);
  const safeTotal = Number.isInteger(parsedTotal) && parsedTotal > 0 ? parsedTotal : book.totalPages;
  const safeRead =
    Number.isInteger(parsedRead) && parsedRead >= 0 ? Math.min(parsedRead, safeTotal) : 0;
  const progress = safeTotal > 0 ? Math.round((safeRead / safeTotal) * 100) : 0;

  function validate() {
    const nextErrors = {};
    if (!title.trim()) nextErrors.title = 'Book title is required.';
    if (!author.trim()) nextErrors.author = 'Author name is required.';
    if (totalPages === '' || !Number.isInteger(parsedTotal) || parsedTotal <= 0) {
      nextErrors.totalPages = 'Must be a whole number greater than 0.';
    }
    if (pagesRead === '' || !Number.isInteger(parsedRead) || parsedRead < 0) {
      nextErrors.pagesRead = 'Cannot be negative (whole numbers only).';
    } else if (Number.isInteger(parsedTotal) && parsedTotal > 0 && parsedRead > parsedTotal) {
      nextErrors.pagesRead = 'Pages read cannot exceed total pages.';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!validate()) {
      toast.error('Please fix the validation errors before saving.');
      return;
    }

    setSaving(true);
    try {
      await onSave(book._id, {
        title: title.trim(),
        author: author.trim(),
        totalPages: parsedTotal,
        pagesRead: parsedRead,
      });
      onClose();
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="edit-modal-title">
      <div className="modal">
        <div className="modal-header">
          <h3 id="edit-modal-title">Update Reading Progress</h3>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close modal">
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate>
          <div className="modal-body">
            <div className="field">
              <label htmlFor="edit-title">Book Title</label>
              <input
                id="edit-title"
                type="text"
                value={title}
                onChange={(e) => {
                  setTitle(e.target.value);
                  if (errors.title) setErrors((p) => ({ ...p, title: undefined }));
                }}
                className={errors.title ? 'input-invalid' : ''}
              />
              {errors.title && <span className="field-error">{errors.title}</span>}
            </div>

            <div className="field">
              <label htmlFor="edit-author">Author Name</label>
              <input
                id="edit-author"
                type="text"
                value={author}
                onChange={(e) => {
                  setAuthor(e.target.value);
                  if (errors.author) setErrors((p) => ({ ...p, author: undefined }));
                }}
                className={errors.author ? 'input-invalid' : ''}
              />
              {errors.author && <span className="field-error">{errors.author}</span>}
            </div>

            <div className="modal-row">
              <div className="field">
                <label htmlFor="edit-total">Total Pages</label>
                <input
                  id="edit-total"
                  type="number"
                  min="1"
                  step="1"
                  value={totalPages}
                  onChange={(e) => {
                    setTotalPages(e.target.value);
                    setErrors((p) => ({ ...p, totalPages: undefined, pagesRead: undefined }));
                  }}
                  className={errors.totalPages ? 'input-invalid' : ''}
                />
                {errors.totalPages && <span className="field-error">{errors.totalPages}</span>}
              </div>

              <div className="field">
                <label htmlFor="edit-read">Pages Read</label>
                <input
                  id="edit-read"
                  type="number"
                  min="0"
                  max={safeTotal}
                  step="1"
                  value={pagesRead}
                  onChange={(e) => {
                    setPagesRead(e.target.value);
                    if (errors.pagesRead) setErrors((p) => ({ ...p, pagesRead: undefined }));
                  }}
                  className={errors.pagesRead ? 'input-invalid' : ''}
                />
                {errors.pagesRead && <span className="field-error">{errors.pagesRead}</span>}
              </div>
            </div>

            <div className="field">
              <div className="progress-meta">
                <label htmlFor="edit-slider">Quick Slide</label>
                <span className={`progress-percent ${progress === 100 ? 'is-complete' : ''}`}>
                  {progress}%
                </span>
              </div>
              <input
                id="edit-slider"
                type="range"
                min="0"
                max={safeTotal}
                value={safeRead}
                onChange={(e) => {
                  setPagesRead(e.target.value);
                  if (errors.pagesRead) setErrors((p) => ({ ...p, pagesRead: undefined }));
                }}
                className="modal-slider"
              />
              <div className="progress-track" aria-hidden="true">
                <div
                  className={`progress-fill ${progress === 100 ? 'is-complete' : ''}`}
                  style={{ width: `${progress}%` }}
                />
              </div>
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-ghost" onClick={onClose} disabled={saving}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
