import { useState, useEffect } from 'react';
import { Trash2, X } from 'lucide-react';

export default function DeleteModal({ book, onClose, onConfirm }) {
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    function onKeyDown(e) {
      if (e.key === 'Escape') onClose();
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [onClose]);

  async function handleConfirm() {
    setDeleting(true);
    try {
      await onConfirm(book._id);
      onClose();
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="delete-modal-title">
      <div className="modal">
        <div className="modal-header">
          <h3 id="delete-modal-title">Delete Book</h3>
          <button type="button" className="icon-btn" onClick={onClose} aria-label="Close modal">
            <X size={18} />
          </button>
        </div>

        <div className="modal-body">
          <p style={{ color: 'var(--text-secondary)' }}>
            Are you sure you want to remove{' '}
            <strong style={{ color: 'var(--text)' }}>&ldquo;{book.title}&rdquo;</strong> by{' '}
            {book.author} from your reading tracker? This action cannot be undone.
          </p>
        </div>

        <div className="modal-footer">
          <button type="button" className="btn btn-ghost" onClick={onClose} disabled={deleting}>
            Cancel
          </button>
          <button type="button" className="btn btn-danger" onClick={handleConfirm} disabled={deleting}>
            <Trash2 size={15} />
            <span>{deleting ? 'Deleting...' : 'Delete Book'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
