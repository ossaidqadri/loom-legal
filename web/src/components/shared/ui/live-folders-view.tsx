import { useFolders } from '@repo/shadcn-ui/hooks/use-folders';
import { FoldersView } from './folders-view';

interface LiveListViewProps {
  headlineText?: string;
  showHeadline?: boolean;
  defaultSortField?: 'name' | 'modified' | 'size' | 'created';
  collapsible?: boolean;
  parent?: string, // parent-folder.id
  sortable?: boolean;
}

export function LiveFoldersView({
  headlineText = 'Quick Access',
  parent,
  showHeadline = true,
  defaultSortField = 'modified',
  collapsible = true,
  sortable = true,
}: LiveListViewProps) {
  const { folders, isLoading } = useFolders(parent);

  return (
    <FoldersView
      headlineText={headlineText}
      folders={folders}
      onFolderOpen={(folder) => window.open('/folder/' + folder.id)}
      showHeadline={showHeadline}
      isLoading={isLoading}
      enableContextMenu={true}
      enableDropdownMenu={true}
      enableRename={true}
      enableShare={true}
      enableCopy={false}
      enableDownload={true}
      enableDelete={true}
    />
  );
}
