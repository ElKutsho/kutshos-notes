import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ChevronsLeft,
  Search,
  Plus,
  Star,
  Trash2,
  LogOut,
  Sun,
  Moon,
  FileText,
} from 'lucide-react';
import { useAuthStore } from '../../stores/useAuthStore';
import { usePageStore } from '../../stores/usePageStore';
import { useThemeStore } from '../../stores/useThemeStore';
import SidebarItem from './SidebarItem';
import SearchModal from '../common/SearchModal';
import TrashBox from '../common/TrashBox';

interface SidebarProps {
  isCollapsed: boolean;
  onToggleCollapse: () => void;
  width: number;
}

export default function Sidebar({ isCollapsed, onToggleCollapse, width }: SidebarProps) {
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();
  const { getPageTree, getFavorites, createPage } = usePageStore();
  const { theme, toggle: toggleTheme } = useThemeStore();
  const [showSearch, setShowSearch] = useState(false);
  const [showTrash, setShowTrash] = useState(false);

  const pageTree = getPageTree();
  const favorites = getFavorites();

  const handleCreatePage = async () => {
    const page = await createPage();
    navigate(`/page/${page._id}`);
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  // Keyboard shortcut for search
  if (typeof window !== 'undefined') {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key === 'k') {
        e.preventDefault();
        setShowSearch(true);
      }
    };
    // Register once
    window.removeEventListener('keydown', handleKeyDown);
    window.addEventListener('keydown', handleKeyDown);
  }

  if (isCollapsed) return null;

  return (
    <>
      <div
        className="h-full flex flex-col overflow-hidden"
        style={{
          backgroundColor: 'var(--bg-sidebar)',
          width,
        }}
      >
        {/* User Section */}
        <div
          className="flex items-center justify-between px-3 py-2"
          style={{ borderBottom: '1px solid var(--border-color)' }}
        >
          <div className="flex items-center gap-2 min-w-0 flex-1">
            <div
              className="w-5 h-5 rounded flex items-center justify-center text-xs font-medium flex-shrink-0"
              style={{ backgroundColor: 'var(--accent)', color: 'white' }}
            >
              {user?.username?.charAt(0).toUpperCase() || 'U'}
            </div>
            <span
              className="text-sm font-medium truncate"
              style={{ color: 'var(--text-primary)' }}
            >
              {user?.username || 'User'}'s Notes
            </span>
          </div>
          <button
            onClick={onToggleCollapse}
            className="p-1 rounded cursor-pointer flex-shrink-0 opacity-0 hover:opacity-100 transition-opacity"
            style={{ color: 'var(--text-secondary)' }}
            onMouseOver={(e) => (e.currentTarget.style.backgroundColor = 'var(--bg-hover)')}
            onMouseOut={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
          >
            <ChevronsLeft size={16} />
          </button>
        </div>

        {/* Quick Actions */}
        <div className="px-1 py-1">
          <button
            onClick={() => setShowSearch(true)}
            className="w-full flex items-center gap-2 px-2 py-1 rounded text-sm cursor-pointer"
            style={{ color: 'var(--text-secondary)' }}
            onMouseOver={(e) => (e.currentTarget.style.backgroundColor = 'var(--bg-hover)')}
            onMouseOut={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
          >
            <Search size={15} />
            <span>Search</span>
            <span className="ml-auto text-xs opacity-60">Ctrl+K</span>
          </button>
        </div>

        {/* Favorites Section */}
        {favorites.length > 0 && (
          <div className="px-1 mt-2">
            <div
              className="flex items-center gap-1 px-2 py-1 text-xs font-medium"
              style={{ color: 'var(--text-secondary)' }}
            >
              <Star size={12} />
              <span>Favorites</span>
            </div>
            {favorites.map((page) => (
              <SidebarItem key={page._id} page={page} level={0} />
            ))}
          </div>
        )}

        {/* Pages Section */}
        <div className="px-1 mt-2 flex-1 overflow-y-auto">
          <div className="flex items-center justify-between px-2 py-1">
            <span
              className="text-xs font-medium"
              style={{ color: 'var(--text-secondary)' }}
            >
              Private
            </span>
            <button
              onClick={handleCreatePage}
              className="p-0.5 rounded cursor-pointer"
              style={{ color: 'var(--text-secondary)' }}
              onMouseOver={(e) => (e.currentTarget.style.backgroundColor = 'var(--bg-hover)')}
              onMouseOut={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
              title="New page"
            >
              <Plus size={14} />
            </button>
          </div>
          {pageTree.map((page) => (
            <SidebarItem key={page._id} page={page} level={0} />
          ))}
          {pageTree.length === 0 && (
            <button
              onClick={handleCreatePage}
              className="w-full flex items-center gap-2 px-2 py-1.5 rounded text-sm cursor-pointer mt-1"
              style={{ color: 'var(--text-tertiary)' }}
              onMouseOver={(e) => (e.currentTarget.style.backgroundColor = 'var(--bg-hover)')}
              onMouseOut={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
            >
              <Plus size={15} />
              <span>Add a page</span>
            </button>
          )}
        </div>

        {/* Bottom Actions */}
        <div
          className="px-1 py-1 flex flex-col gap-0.5"
          style={{ borderTop: '1px solid var(--border-color)' }}
        >
          <button
            onClick={handleCreatePage}
            className="w-full flex items-center gap-2 px-2 py-1 rounded text-sm cursor-pointer"
            style={{ color: 'var(--text-secondary)' }}
            onMouseOver={(e) => (e.currentTarget.style.backgroundColor = 'var(--bg-hover)')}
            onMouseOut={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
          >
            <Plus size={15} />
            <span>New page</span>
          </button>
          <button
            onClick={() => setShowTrash(true)}
            className="w-full flex items-center gap-2 px-2 py-1 rounded text-sm cursor-pointer"
            style={{ color: 'var(--text-secondary)' }}
            onMouseOver={(e) => (e.currentTarget.style.backgroundColor = 'var(--bg-hover)')}
            onMouseOut={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
          >
            <Trash2 size={15} />
            <span>Trash</span>
          </button>
          <div className="flex items-center gap-0.5">
            <button
              onClick={toggleTheme}
              className="flex-1 flex items-center gap-2 px-2 py-1 rounded text-sm cursor-pointer"
              style={{ color: 'var(--text-secondary)' }}
              onMouseOver={(e) => (e.currentTarget.style.backgroundColor = 'var(--bg-hover)')}
              onMouseOut={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
            >
              {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
              <span>{theme === 'dark' ? 'Light mode' : 'Dark mode'}</span>
            </button>
            <button
              onClick={handleLogout}
              className="p-1.5 rounded cursor-pointer"
              style={{ color: 'var(--text-secondary)' }}
              onMouseOver={(e) => (e.currentTarget.style.backgroundColor = 'var(--bg-hover)')}
              onMouseOut={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
              title="Log out"
            >
              <LogOut size={15} />
            </button>
          </div>
        </div>
      </div>

      {/* Modals */}
      {showSearch && <SearchModal onClose={() => setShowSearch(false)} />}
      {showTrash && <TrashBox onClose={() => setShowTrash(false)} />}
    </>
  );
}
