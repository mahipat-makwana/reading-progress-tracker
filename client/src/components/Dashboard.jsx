import { useState, useEffect, useMemo, useCallback } from 'react';
import { BookOpen, CheckCircle2, Library, Search, TrendingUp } from 'lucide-react';
import toast from 'react-hot-toast';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import Navbar from './Navbar';
import BookForm from './BookForm';
import BookCard from './BookCard';
import EditProgressModal from './EditProgressModal';
import DeleteModal from './DeleteModal';

const FILTERS = ['All', 'Reading', 'Completed', 'Not Started'];

export default function Dashboard() {
  const { user } = useAuth();
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [editingBook, setEditingBook] = useState(null);
  const [deletingBook, setDeletingBook] = useState(null);

  const fetchBooks = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/books');
      setBooks(data.books || []);
    } catch (err) {
      if (err.response?.status !== 401) {
        toast.error(err.response?.data?.message || 'Failed to load your books.');
      }
    } finally {
      setLoading(false);
    }
  }, []);

  // Re-fetch strictly scoped books whenever active user changes
  useEffect(() => {
    setBooks([]);
    fetchBooks();
    return () => setBooks([]);
  }, [user?._id, fetchBooks]);

  async function handleAddBook(payload) {
    try {
      const { data } = await api.post('/books', payload);
      setBooks((prev) => [data.book, ...prev]);
      toast.success(data.message || `"${data.book.title}" added!`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not add book.');
      throw err;
    }
  }

  async function handleUpdateBook(id, payload) {
    try {
      const { data } = await api.put(`/books/${id}`, payload);
      setBooks((prev) => prev.map((b) => (b._id === id ? data.book : b)));
      toast.success(data.message || 'Book progress updated!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not update book.');
      throw err;
    }
  }

  async function handleQuickUpdate(book, nextPagesRead) {
    try {
      const { data } = await api.put(`/books/${book._id}`, {
        pagesRead: nextPagesRead,
      });
      setBooks((prev) => prev.map((b) => (b._id === book._id ? data.book : b)));
      toast.success(
        nextPagesRead >= book.totalPages
          ? `Finished "${book.title}"! Great job!`
          : `Updated "${book.title}" to ${nextPagesRead} pages.`
      );
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not update progress.');
    }
  }

  async function handleDeleteBook(id) {
    try {
      const { data } = await api.delete(`/books/${id}`);
      setBooks((prev) => prev.filter((b) => b._id !== id));
      toast.success(data.message || 'Book deleted.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not delete book.');
      throw err;
    }
  }

  const stats = useMemo(() => {
    const totalBooks = books.length;
    const completedBooks = books.filter((b) => b.pagesRead >= b.totalPages).length;
    const totalPagesRead = books.reduce((sum, b) => sum + b.pagesRead, 0);
    const totalPagesAll = books.reduce((sum, b) => sum + b.totalPages, 0);
    const overallProgress =
      totalPagesAll > 0 ? Math.round((totalPagesRead / totalPagesAll) * 100) : 0;

    return { totalBooks, completedBooks, totalPagesRead, overallProgress };
  }, [books]);

  const filteredBooks = useMemo(() => {
    const q = search.trim().toLowerCase();
    return books.filter((book) => {
      const status =
        book.pagesRead === 0
          ? 'Not Started'
          : book.pagesRead >= book.totalPages
            ? 'Completed'
            : 'Reading';
      const matchesFilter = filter === 'All' || status === filter;
      const matchesSearch =
        !q ||
        book.title.toLowerCase().includes(q) ||
        book.author.toLowerCase().includes(q);
      return matchesFilter && matchesSearch;
    });
  }, [books, filter, search]);

  return (
    <>
      <Navbar />

      <main className="container">
        <div className="dashboard-heading">
          <h1>Hello, {user?.name?.split(' ')[0]}</h1>
          <p>Here is your personal reading dashboard. Only you can view and manage these books.</p>
        </div>

        <section className="stats-grid" aria-label="Reading summary">
          <div className="stat-card">
            <div className="stat-icon stat-icon-primary">
              <Library size={20} />
            </div>
            <div>
              <div className="stat-value">{stats.totalBooks}</div>
              <div className="stat-label">Total Books</div>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon stat-icon-success">
              <CheckCircle2 size={20} />
            </div>
            <div>
              <div className="stat-value">{stats.completedBooks}</div>
              <div className="stat-label">Completed</div>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon stat-icon-accent">
              <BookOpen size={20} />
            </div>
            <div>
              <div className="stat-value">{stats.totalPagesRead.toLocaleString()}</div>
              <div className="stat-label">Pages Read</div>
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-icon stat-icon-info">
              <TrendingUp size={20} />
            </div>
            <div>
              <div className="stat-value">{stats.overallProgress}%</div>
              <div className="stat-label">Overall Progress</div>
            </div>
          </div>
        </section>

        <BookForm onAddBook={handleAddBook} />

        <div className="toolbar">
          <div className="filter-pills" role="tablist" aria-label="Filter books by status">
            {FILTERS.map((item) => (
              <button
                key={item}
                type="button"
                role="tab"
                aria-selected={filter === item}
                className={`filter-pill ${filter === item ? 'active' : ''}`}
                onClick={() => setFilter(item)}
              >
                {item}
              </button>
            ))}
          </div>

          <div className="search-box">
            <Search size={16} className="search-icon" />
            <input
              type="text"
              placeholder="Search title or author..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              aria-label="Search books by title or author"
            />
          </div>
        </div>

        {loading ? (
          <div className="empty-state">
            <div className="spinner" style={{ margin: '0 auto 12px' }} />
            <p>Loading your library...</p>
          </div>
        ) : filteredBooks.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">
              <BookOpen size={26} />
            </div>
            <h3>{books.length === 0 ? 'Your shelf is empty' : 'No matching books'}</h3>
            <p>
              {books.length === 0
                ? 'Use the form above to add your first book and start tracking your progress.'
                : 'Try changing the status filter or clearing your search query.'}
            </p>
          </div>
        ) : (
          <section className="books-grid" aria-label="Saved books">
            {filteredBooks.map((book) => (
              <BookCard
                key={book._id}
                book={book}
                onEdit={setEditingBook}
                onDelete={setDeletingBook}
                onQuickUpdate={handleQuickUpdate}
              />
            ))}
          </section>
        )}
      </main>

      {editingBook && (
        <EditProgressModal
          book={editingBook}
          onClose={() => setEditingBook(null)}
          onSave={handleUpdateBook}
        />
      )}

      {deletingBook && (
        <DeleteModal
          book={deletingBook}
          onClose={() => setDeletingBook(null)}
          onConfirm={handleDeleteBook}
        />
      )}
    </>
  );
}
