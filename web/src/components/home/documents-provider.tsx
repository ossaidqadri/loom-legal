import { ListView } from '@/components/shared/ui/list-view';
import { useDocuments } from '@/hooks/use-documents';

interface DocumentsProviderProps {
  headlineText?: string;
  showHeadline?: boolean;
  defaultSortField?: 'name' | 'modified' | 'size' | 'created';
  collapsible?: boolean;
  sortable?: boolean;
}

export function DocumentsProvider({
  headlineText = 'My Files',
  showHeadline = true,
  defaultSortField = 'modified',
  collapsible = true,
  sortable = true,
}: DocumentsProviderProps) {
  const { documents, isLoading } = useDocuments();

  return (
    <ListView
      headlineText={headlineText}
      items={documents}
      showHeadline={showHeadline}
      defaultSortField={defaultSortField}
      collapsible={collapsible}
      sortable={sortable}
      isLoading={isLoading}
      enableContextMenu={true}
      enableDropdownMenu={true}
      enableOpen={true}
      enableOpenNewTab={true}
      enableDetails={true}
      enableRename={true}
      enableShare={true}
      enableCopy={false}
      enableDownload={true}
      enableDelete={true}
    />
  );
}