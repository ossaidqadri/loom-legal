import { IconFolder } from "@tabler/icons-react"
import { Button } from "@/components/ui/button"
import { Fragment, useState, type ReactNode } from "react"
import type { IFolderItem } from "@/types/Dashboard"

export interface IFolderViewProps {
  showHeadline?: boolean,
  headlineText?: string | ReactNode,
  initialFolderCount?: number,
  folders: IFolderItem[],
  openInNew?: boolean,
  URLCreator: (folder: IFolderItem) => string
}
export function FoldersView({ showHeadline, headlineText, initialFolderCount, folders, openInNew, URLCreator }: IFolderViewProps) {
  const [showAll, setShowAll] = useState(false);
  // Default to 5 folder's before view-more
  if (!initialFolderCount) initialFolderCount = 5;
  const displayedFolders = showAll ? folders : folders.slice(0, initialFolderCount);

  if (!folders.length || !displayedFolders.length) return null;

  return (
    <Fragment>
      <div className="flex items-center justify-between mb-4">
        {showHeadline && <h2
          className="text-xl font-semibold"
          style={{ color: 'oklch(47.16% 0.073 211.70)' }}
        >
          {headlineText}
        </h2>}
        <Button
          variant="outline"
          size="sm"
          className="text-sm cusor-pointer font-medium hover:bg-gray-100 rounded-full"
          onClick={() => setShowAll(!showAll)}
        >
          {showAll ? 'Show Less ↑' : 'View All →'}
        </Button>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
        {displayedFolders.map((folder) => (
          <a href={URLCreator(folder)} target={!!openInNew ? '_blank' : '_self'} key={folder.id}>
            <div
              className="flex flex-col items-center p-4 bg-white border rounded-md hover:rounded-xl duration-150 hover:bg-background hover:shadow-md transition-all hover:scale-105 cursor-pointer"
            >
              <div className={`p-3 rounded-lg ${folder.meta.color} mb-3`}>
                <IconFolder className="w-6 h-6" />
              </div>
              <span className="text-sm font-medium text-center">{folder.name}</span>
              <span className="text-sm text-neutral-800 text-center">{folder.meta.fileCount} Files · {folder.category}</span>
            </div>
          </a>
        ))}
      </div>
    </Fragment>
  )
}