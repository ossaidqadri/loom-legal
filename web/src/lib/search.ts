import Fuse from 'fuse.js';
import type { SearchResult, SearchResultType } from '@/state/search';

import filesData from '@/data/dashboard/home/files.json';
import foldersData from '@/data/dashboard/home/folders.json';
import templatesData from '@/data/dashboard/templates.json';

export interface SearchableItem {
  id: string;
  title: string;
  subtitle?: string;
  description?: string;
  type: SearchResultType;
  tags?: string[];
  category?: string;
  path?: string;
  meta?: any;
}

const searchableFiles: SearchableItem[] = filesData.map(file => ({
  id: file.id,
  title: file.name,
  subtitle: `${file.tags.join(', ')} • ${new Date(file.timestamp.createdAt).toLocaleDateString()}`,
  description: `File in ${file.location}`,
  type: 'file' as SearchResultType,
  tags: file.tags,
  category: file.meta.type.mime,
  path: `/document/${file.id}`,
  meta: file
}));

const searchableFolders: SearchableItem[] = foldersData.map(folder => ({
  id: folder.id,
  title: folder.name,
  subtitle: `${folder.meta.fileCount} files • ${folder.category}`,
  description: folder.tags.join(', '),
  type: 'folder' as SearchResultType,
  tags: folder.tags,
  category: folder.category,
  path: `/folder/${folder.id}`,
  meta: folder
}));

const searchableTemplates: SearchableItem[] = templatesData.map(template => ({
  id: template.id,
  title: template.title,
  subtitle: template.category,
  description: template.description,
  type: 'template' as SearchResultType,
  tags: template.tags,
  category: template.category,
  path: `/new?template=${template.id}`,
  meta: template
}));

const searchableActions: SearchableItem[] = [
  {
    id: 'action-new-document',
    title: 'New Document',
    subtitle: 'Create a new document',
    description: 'Start writing with a blank document',
    type: 'action' as SearchResultType,
    tags: ['create', 'new', 'document'],
    category: 'action',
    path: '/new'
  },
  {
    id: 'action-new-folder',
    title: 'New Folder',
    subtitle: 'Create a new folder',
    description: 'Organize your documents in folders',
    type: 'action' as SearchResultType,
    tags: ['create', 'new', 'folder', 'organize'],
    category: 'action',
    path: '/dashboard?action=new-folder'
  }
];

const allSearchableItems: SearchableItem[] = [
  ...searchableFiles,
  ...searchableFolders,
  ...searchableTemplates,
  ...searchableActions
];

const fuseOptions = {
  keys: [
    { name: 'title', weight: 0.4 },
    { name: 'description', weight: 0.3 },
    { name: 'tags', weight: 0.2 },
    { name: 'category', weight: 0.1 }
  ],
  threshold: 0.3,
  includeScore: true,
  minMatchCharLength: 1
};

const fuse = new Fuse(allSearchableItems, fuseOptions);

export const getSearchIcon = (type: SearchResultType, meta?: any): string => {
  switch (type) {
    case 'file':
      if (meta?.type?.mime?.includes('image')) return 'image';
      if (meta?.type?.mime?.includes('pdf')) return 'file-text';
      if (meta?.type?.mime?.includes('word')) return 'file-text';
      return 'file';
    case 'folder':
      return meta?.icon || 'folder';
    case 'template':
      return 'file-plus';
    case 'action':
      return 'plus';
    default:
      return 'file';
  }
};

export const performSearch = (query: string, currentPage: string = 'dashboard'): SearchResult[] => {
  if (!query.trim()) {
    return getQuickActions(currentPage);
  }

  const results = fuse.search(query);
  
  const searchResults: SearchResult[] = results.map(result => ({
    id: result.item.id,
    title: result.item.title,
    subtitle: result.item.subtitle,
    description: result.item.description,
    type: result.item.type,
    icon: getSearchIcon(result.item.type, result.item.meta),
    path: result.item.path,
    tags: result.item.tags,
    category: result.item.category,
    onClick: () => {
      if (result.item.path) {
        window.location.href = result.item.path;
      }
    }
  }));

  return prioritizeResultsByContext(searchResults, currentPage);
};

const getQuickActions = (currentPage: string): SearchResult[] => {
  const quickActions = searchableActions.map(action => ({
    id: action.id,
    title: action.title,
    subtitle: action.subtitle,
    description: action.description,
    type: action.type,
    icon: getSearchIcon(action.type),
    path: action.path,
    tags: action.tags,
    category: action.category,
    onClick: () => {
      if (action.path) {
        window.location.href = action.path;
      }
    }
  }));

  return quickActions;
};

const prioritizeResultsByContext = (results: SearchResult[], currentPage: string): SearchResult[] => {
  if (currentPage === 'dashboard') {
    return results.sort((a, b) => {
      const typeOrder: Record<SearchResultType, number> = {
        action: 0,
        folder: 1,
        file: 2,
        template: 3,
        client: 4
      };
      return typeOrder[a.type] - typeOrder[b.type];
    });
  }

  if (currentPage.startsWith('folder/')) {
    return results.sort((a, b) => {
      if (a.type === 'file' && b.type !== 'file') return -1;
      if (b.type === 'file' && a.type !== 'file') return 1;
      return 0;
    });
  }

  return results;
};