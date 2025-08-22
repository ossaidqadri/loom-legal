import { IconFile, IconFolder, IconDots, IconChevronDown } from "@tabler/icons-react"
import { Button } from "@/components/ui/button"
import { Collapsible, CollapsibleTrigger, CollapsibleContent } from "@/components/ui/collapsible"
import { useState } from "react"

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

export function RecentDrafts() {
  const [isOpen, setIsOpen] = useState(true)

  return (
    <section className="mb-8">
      <Collapsible open={isOpen} onOpenChange={setIsOpen}>
        <div className="flex items-center justify-between mb-4">
          <div className="flex-1">
            <CollapsibleTrigger className="flex items-center gap-2 w-full text-left">
              <h2 className="text-xl font-semibold text-primary">
                Recent Drafts
              </h2>
              <IconChevronDown 
                className={`w-5 h-5 text-muted-foreground transition-transform duration-200 ${
                  isOpen ? 'transform rotate-180' : ''
                }`}
              />
            </CollapsibleTrigger>
            <p className="text-sm text-muted-foreground mt-1">
              Lexa redefines legal aid in Pakistan with 24/7 AI support for experts and students. Get started now!
            </p>
          </div>
          <Button 
            className="px-4 cursor-pointer rounded-full bg-primary text-primary-foreground hover:bg-primary/90"
          >
            Create New
          </Button>
        </div>
        
        <CollapsibleContent className="space-y-3">
          {drafts.map((draft) => (
            <div
              key={draft.id}
              className="flex items-center hover:scale-101 cursor-pointer gap-4 p-4 bg-card border border-border rounded-md hover:rounded-xl hover:shadow-sm transition-all duration-150"
            >
              <div className="flex-shrink-0">
                {draft.type === 'file' ? (
                  <div className="p-2 bg-muted rounded-lg">
                    <IconFile className="w-5 h-5 text-muted-foreground" />
                  </div>
                ) : (
                  <div className="p-2 bg-muted rounded-lg">
                    <IconFolder className="w-5 h-5 text-muted-foreground" />
                  </div>
                )}
              </div>
              
              <div className="flex-1 min-w-0">
                <h3 className="font-medium text-foreground truncate">
                  {draft.title}
                </h3>
                <div className="flex items-center gap-2 mt-1 text-sm text-muted-foreground">
                  <span>{draft.date}</span>
                  <span>•</span>
                  <span>{draft.category}</span>
                </div>
              </div>
              
              <div className="flex items-center gap-2">
                <div className="flex gap-1">
                  <div className="w-6 h-6 bg-muted rounded-full"></div>
                  <div className="w-6 h-6 bg-muted rounded-full"></div>
                  <div className="w-6 h-6 bg-muted rounded-full"></div>
                  <div className="w-6 h-6 bg-muted rounded-full"></div>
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