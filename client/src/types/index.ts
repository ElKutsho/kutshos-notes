export interface User {
  _id: string;
  email: string;
  username: string;
  avatar: string;
  settings: {
    theme: 'light' | 'dark';
  };
}

export interface Page {
  _id: string;
  title: string;
  icon: string;
  coverImage: string;
  content: any;
  userId: string;
  parentId: string | null;
  order: number;
  isArchived: boolean;
  isFavorite: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface PageTreeItem extends Omit<Page, 'content'> {
  children: PageTreeItem[];
  isExpanded: boolean;
}

export interface AuthResponse {
  user: User;
  token: string;
}

export interface CreatePageData {
  title?: string;
  parentId?: string | null;
  icon?: string;
}

export interface UpdatePageData {
  title?: string;
  content?: any;
  icon?: string;
  coverImage?: string;
  isFavorite?: boolean;
  parentId?: string | null;
  order?: number;
}
