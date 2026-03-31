import { create } from 'zustand';
import { pagesApi } from '../api/pages';
import type { Page, PageTreeItem, CreatePageData, UpdatePageData } from '../types';

interface PageState {
  pages: Page[];
  activePage: Page | null;
  trashPages: Page[];
  isLoading: boolean;
  isSaving: boolean;
  expandedIds: Set<string>;

  // Actions
  fetchPages: () => Promise<void>;
  fetchPage: (id: string) => Promise<void>;
  createPage: (data?: CreatePageData) => Promise<Page>;
  updatePage: (id: string, data: UpdatePageData) => Promise<void>;
  archivePage: (id: string) => Promise<void>;
  restorePage: (id: string) => Promise<void>;
  permanentDelete: (id: string) => Promise<void>;
  fetchTrash: () => Promise<void>;
  toggleExpand: (id: string) => void;
  reorderPage: (id: string, parentId: string | null, order: number) => Promise<void>;
  setActivePage: (page: Page | null) => void;

  // Computed helpers
  getPageTree: () => PageTreeItem[];
  getFavorites: () => PageTreeItem[];
  getBreadcrumbs: (id: string) => Page[];
}

// Load expanded state from localStorage
const loadExpandedIds = (): Set<string> => {
  try {
    const stored = localStorage.getItem('expandedPageIds');
    if (stored) return new Set(JSON.parse(stored));
  } catch { /* ignore */ }
  return new Set();
};

const saveExpandedIds = (ids: Set<string>) => {
  localStorage.setItem('expandedPageIds', JSON.stringify([...ids]));
};

export const usePageStore = create<PageState>((set, get) => ({
  pages: [],
  activePage: null,
  trashPages: [],
  isLoading: false,
  isSaving: false,
  expandedIds: loadExpandedIds(),

  fetchPages: async () => {
    set({ isLoading: true });
    try {
      const pages = await pagesApi.getAll();
      set({ pages, isLoading: false });
    } catch {
      set({ isLoading: false });
    }
  },

  fetchPage: async (id: string) => {
    set({ isLoading: true });
    try {
      const page = await pagesApi.getOne(id);
      set({ activePage: page, isLoading: false });
    } catch {
      set({ activePage: null, isLoading: false });
    }
  },

  createPage: async (data?: CreatePageData) => {
    const page = await pagesApi.create(data || {});
    // Auto-expand parent if creating a child page
    if (data?.parentId) {
      const expandedIds = new Set(get().expandedIds);
      expandedIds.add(data.parentId);
      saveExpandedIds(expandedIds);
      set({ expandedIds });
    }
    await get().fetchPages();
    return page;
  },

  updatePage: async (id: string, data: UpdatePageData) => {
    set({ isSaving: true });
    try {
      const updated = await pagesApi.update(id, data);
      // Update activePage if it's the same page
      const { activePage } = get();
      if (activePage && activePage._id === id) {
        set({ activePage: { ...activePage, ...updated } });
      }
      // Update pages list (for sidebar) if title/icon/favorite changed
      if (data.title !== undefined || data.icon !== undefined || data.isFavorite !== undefined) {
        set((state) => ({
          pages: state.pages.map((p) =>
            p._id === id ? { ...p, ...data } : p
          ),
        }));
      }
      set({ isSaving: false });
    } catch {
      set({ isSaving: false });
    }
  },

  archivePage: async (id: string) => {
    await pagesApi.archive(id);
    // Remove from activePage if it was the current one
    const { activePage } = get();
    if (activePage && activePage._id === id) {
      set({ activePage: null });
    }
    await get().fetchPages();
  },

  restorePage: async (id: string) => {
    await pagesApi.restore(id);
    await Promise.all([get().fetchPages(), get().fetchTrash()]);
  },

  permanentDelete: async (id: string) => {
    await pagesApi.permanentDelete(id);
    await get().fetchTrash();
  },

  fetchTrash: async () => {
    try {
      const trashPages = await pagesApi.getTrash();
      set({ trashPages });
    } catch { /* ignore */ }
  },

  toggleExpand: (id: string) => {
    set((state) => {
      const expandedIds = new Set(state.expandedIds);
      if (expandedIds.has(id)) {
        expandedIds.delete(id);
      } else {
        expandedIds.add(id);
      }
      saveExpandedIds(expandedIds);
      return { expandedIds };
    });
  },

  reorderPage: async (id: string, parentId: string | null, order: number) => {
    await pagesApi.reorder(id, { parentId, order });
    await get().fetchPages();
  },

  setActivePage: (page: Page | null) => set({ activePage: page }),

  // Build tree from flat pages array
  getPageTree: () => {
    const { pages, expandedIds } = get();
    const pageMap = new Map<string | null, Page[]>();

    // Group pages by parentId
    for (const page of pages) {
      const key = page.parentId || null;
      if (!pageMap.has(key)) pageMap.set(key, []);
      pageMap.get(key)!.push(page);
    }

    // Recursively build tree
    const buildTree = (parentId: string | null): PageTreeItem[] => {
      const children = pageMap.get(parentId) || [];
      return children
        .sort((a, b) => a.order - b.order)
        .map((page) => ({
          ...page,
          children: buildTree(page._id),
          isExpanded: expandedIds.has(page._id),
        }));
    };

    return buildTree(null);
  },

  getFavorites: () => {
    const tree = get().getPageTree();
    const favorites: PageTreeItem[] = [];

    const findFavorites = (items: PageTreeItem[]) => {
      for (const item of items) {
        if (item.isFavorite) favorites.push(item);
        findFavorites(item.children);
      }
    };

    findFavorites(tree);
    return favorites;
  },

  getBreadcrumbs: (id: string) => {
    const { pages } = get();
    const pageMap = new Map(pages.map((p) => [p._id, p]));
    const breadcrumbs: Page[] = [];
    let currentId: string | null = id;

    while (currentId) {
      const page = pageMap.get(currentId);
      if (!page) break;
      breadcrumbs.unshift(page);
      currentId = page.parentId;
    }

    return breadcrumbs;
  },
}));
