import { IconFile, IconFolder, IconDots, IconChevronDown } from "@tabler/icons-react"
import { Button } from "@/components/ui/button"
import { Collapsible, CollapsibleTrigger, CollapsibleContent } from "@/components/ui/collapsible"
import { useState, type ReactNode } from "react"
import type { IFileItem, IFolderItem } from "@/types/Dashboard"

const drafts = [
  {
    id: 1,
    title: "DRAFT OF THE PERSONAL DATA PROTECTION BILL, 2023",
    date: "18 Feb 2025",
    category: "Data Protection",
    type: "file"
  },
  {
    id: 2,
    title: "Project name",
    date: "18 Feb 2025",
    category: "Folder",
    type: "folder"
  },
  {
    id: 3,
    title: "Project name",
    date: "18 Feb 2025",
    category: "Folder",
    type: "folder"
  }
]

export interface IFileViewProps {
  showHeadline?: boolean,
  headlineText?: string | ReactNode,
  openInNew?: boolean,
  files: IFileItem[],
  URLCreator: (folder: IFileItem) => string
}
export function FileView({ showHeadline, headlineText, files, openInNew, URLCreator }: IFileViewProps) {
  const [isOpen, setIsOpen] = useState(true)

  return (
    <section className="mb-8">
      <Collapsible open={isOpen} onOpenChange={setIsOpen}>
        {showHeadline && (
          <div className="flex items-center justify-between mb-4">
            <div className="flex-1">
              <CollapsibleTrigger className="flex items-center gap-2 w-full text-left">
                <h2
                  className="text-xl font-semibold"
                  style={{ color: 'oklch(47.16% 0.073 211.70)' }}
                >
                  Recent Drafts
                </h2>
                <IconChevronDown
                  className={`w-5 h-5 text-gray-500 transition-transform duration-200 ${isOpen ? 'transform rotate-180' : ''
                    }`}
                />
              </CollapsibleTrigger>
              <p className="text-sm text-gray-600 mt-1">
                Lexa redefines legal aid in Pakistan with 24/7 AI support for experts and students. Get started now!
              </p>
            </div>
          </div>

        )}
        <CollapsibleContent className="space-y-3">
          {drafts.map((draft) => (
            <div
              key={draft.id}
              className="flex items-center hover:scale-101 cursor-pointer gap-4 p-4 bg-white border rounded-md hover:rounded-xl hover:shadow-sm transition-all duration-150"
            >
              <div className="flex-shrink-0">
                {draft.type === 'file' ? (
                  <div className="p-2 bg-gray-100 rounded-lg">
                    <IconFile className="w-5 h-5 text-gray-600" />
                  </div>
                ) : (
                  <div className="p-2 bg-gray-100 rounded-lg">
                    <IconFolder className="w-5 h-5 text-gray-600" />
                  </div>
                )}
              </div>

              <div className="flex-1 min-w-0">
                <h3 className="font-medium text-gray-900 truncate">
                  {draft.title}
                </h3>
                <div className="flex items-center gap-2 mt-1 text-sm text-gray-500">
                  <span>{draft.date}</span>
                  <span>•</span>
                  <span>{draft.category}</span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <div className="flex gap-1">
                  <div className="w-6 h-6 bg-gray-300 rounded-full"></div>
                  <div className="w-6 h-6 bg-gray-300 rounded-full"></div>
                  <div className="w-6 h-6 bg-gray-300 rounded-full"></div>
                  <div className="w-6 h-6 bg-gray-300 rounded-full"></div>
                </div>
                <Button variant="ghost" size="sm" className="p-1 rounded-full">
                  <IconDots className="w-4 h-4" />
                </Button>
              </div>
            </div>
          ))}
        </CollapsibleContent>
      </Collapsible>
    </section>
  )
}