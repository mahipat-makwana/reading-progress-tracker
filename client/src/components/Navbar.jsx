import { BookOpen, LogOut, User as UserIcon } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <div className="brand">
          <div className="brand-icon" aria-hidden="true">
            <BookOpen size={20} strokeWidth={2.2} />
          </div>
          <div>
            <span className="brand-name">PageTurn</span>
            <span className="brand-tag">Reading Tracker</span>
          </div>
        </div>

        <div className="navbar-actions">
          <div className="user-pill" title={user?.email}>
            <span className="user-avatar" aria-hidden="true">
              <UserIcon size={14} />
            </span>
            <span className="user-name">{user?.name}</span>
          </div>
          <button type="button" className="btn btn-ghost" onClick={logout}>
            <LogOut size={16} />
            <span>Log out</span>
          </button>
        </div>
      </div>
    </header>
  );
}
