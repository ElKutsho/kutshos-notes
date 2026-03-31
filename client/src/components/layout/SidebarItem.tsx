import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ChevronRight, FileText, MoreHorizontal, Plus, Star, Trash2 } from 'lucide-react';
import { usePageStore } from '../../stores/usePageStore';
import type { PageTreeItem } from '../../types';

interface SidebarItemProps {
  page: PageTreeItem;
  level: number;
}

export default function SidebarItem({ page, level }: SidebarItemProps) {
  const navigate = useNavigate();
  const { id: activeId } = useParams();
  const { toggleExpand, createPage, archivePage, updatePage } = usePageStore();
  const [showMenu, setShowMenu] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  const isActive = activeId === page._id;
  const hasChildren = page.children.length > 0;

  const handleClick = () => {
    navigate(`/page/${page._id}`);
  };

  const handleToggle = (e: React.MouseEvent) => {
    e.stopPropagation();
    toggleExpand(page._id);
  };

  const handleAddChild = async (e: React.MouseEvent) => {
    e.stopPropagation();
    const newPage = await createPage({ parentId: page._id });
    navigate(`/page/${newPage._id}`);
  };

  const handleArchive = async (e: React.MouseEvent) => {
    e.stopPropagation();
    setShowMenu(false);
    await archivePage(page._id);
    if (isActive) navigate('/');
  };

  const handleToggleFavorite = async (e: React.MouseEvent) => {
    e.stopPropagation();
    setShowMenu(false);
    await updatePage(page._id, { isFavorite: !page.isFavorite });
  };

  return (
    <div>
      <div
        className="group flex items-center w-full rounded cursor-pointer relative"
        style={{
          paddingLeft: `${8 + level * 16}px`,
          paddingRight: '4px',
          height: '28px',
          backgroundColor: isActive
            ? 'var(--bg-active)'
            : isHovered
            ? 'var(--bg-hover)'
            : 'transparent',
          color: 'var(--text-primary)',
        }}
        onClick={handleClick}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => { setIsHovered(false); setShowMenu(false); }}
      >
        {/* Expand/Collapse Toggle */}
        <button
          onClick={handleToggle}
          className="flex-shrink-0 p-0.5 rounded cursor-pointer"
          style={{
            color: 'var(--text-secondary)',
            visibility: hasChildren ? 'visible' : 'hidden',
          }}
        >
          <ChevronRight
            size={12}
            style={{
              transform: page.isExpanded ? 'rotate(90deg)' : 'rotate(0deg)',
              transition: 'transform 150ms ease',
            }}
          />
        </button>

        {/* Icon */}
        <span className="flex-shrink-0 w-5 h-5 flex items-center justify-center text-sm mr-1">
          {page.icon ? (
            <span>{page.icon}</span>
          ) : (
            <FileText size={14} style={{ color: 'var(--text-secondary)' }} />
          )}
        </span>

        {/* Title */}
        <span
          className="flex-1 text-sm truncate"
          style={{ color: 'var(--text-primary)' }}
        >
          {page.title || 'Untitled'}
        </span>

        {/* Action Buttons (visible on hover) */}
        <div
          className="flex items-center gap-0.5 flex-shrink-0"
          style={{ opacity: isHovered ? 1 : 0, transition: 'opacity 100ms' }}
        >
          <button
            onClick={(e) => { e.stopPropagation(); setShowMenu(!showMenu); }}
            className="p-0.5 rounded cursor-pointer"
            style={{ color: 'var(--text-secondary)' }}
            onMouseOver={(e) => (e.currentTarget.style.backgroundColor = 'var(--bg-active)')}
            onMouseOut={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
          >
            <MoreHorizontal size={14} />
          </button>
          <button
            onClick={handleAddChild}
            className="p-0.5 rounded cursor-pointer"
            style={{ color: 'var(--text-secondary)' }}
            onMouseOver={(e) => (e.currentTarget.style.backgroundColor = 'var(--bg-active)')}
            onMouseOut={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
          >
            <Plus size={14} />
          </button>
        </div>

        {/* Context Menu */}
        {showMenu && (
          <div
            className="absolute right-0 top-full mt-1 py-1 rounded-lg shadow-lg z-50 min-w-[180px]"
            style={{
              backgroundColor: 'var(--bg-primary)',
              border: '1px solid var(--border-color)',
              boxShadow: '0 4px 16px var(--shadow-md)',
            }}
          >
            <button
              onClick={handleToggleFavorite}
              className="w-full flex items-center gap-2 px-3 py-1.5 text-sm cursor-pointer"
              style={{ color: 'var(--text-primary)' }}
              onMouseOver={(e) => (e.currentTarget.style.backgroundColor = 'var(--bg-hover)')}
              onMouseOut={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
            >
              <Star size={14} fill={page.isFavorite ? 'currentColor' : 'none'} />
              {page.isFavorite ? 'Remove from favorites' : 'Add to favorites'}
            </button>
            <button
              onClick={handleArchive}
              className="w-full flex items-center gap-2 px-3 py-1.5 text-sm cursor-pointer"
              style={{ color: 'var(--danger)' }}
              onMouseOver={(e) => (e.currentTarget.style.backgroundColor = 'var(--bg-hover)')}
              onMouseOut={(e) => (e.currentTarget.style.backgroundColor = 'transparent')}
            >
              <Trash2 size={14} />
              Delete
            </button>
          </div>
        )}
      </div>

      {/* Children */}
      {page.isExpanded && hasChildren && (
        <div>
          {page.children.map((child) => (
            <SidebarItem key={child._id} page={child} level={level + 1} />
          ))}
        </div>
      )}
    </div>
  );
}
