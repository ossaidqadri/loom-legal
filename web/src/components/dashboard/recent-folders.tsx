import { IconFolder } from "@tabler/icons-react"
import { Button } from "@/components/ui/button"
import { useState } from "react"

const folders = [
  { name: "Healthcare", fileCount: 25, color: "bg-orange-100 text-orange-700" },
  { name: "Technology", fileCount: 46, color: "bg-orange-100 text-orange-700" },
  { name: "Retail", fileCount: 23, color: "bg-orange-100 text-orange-700" },
  { name: "Education", fileCount: 53, color: "bg-orange-100 text-orange-700" },
  { name: "Finance", fileCount: 31, color: "bg-orange-100 text-orange-700" },
  { name: "Legal Services", fileCount: 25, color: "bg-blue-100 text-blue-700" },
  { name: "Manufacturing", fileCount: 13, color: "bg-green-100 text-green-700" },
  { name: "Real Estate", fileCount: 12, color: "bg-purple-100 text-purple-700" },
  { name: "Construction", fileCount: 32, color: "bg-yellow-100 text-yellow-700" },
]

export function RecentFolders() {
  const [showAll, setShowAll] = useState(false)
  const initialFolderCount = 5
  const displayedFolders = showAll ? folders : folders.slice(0, initialFolderCount)

  return (
    <section className="mb-8">
      <div className="flex items-center justify-between mb-4">
        <h2 
          className="text-xl font-semibold"
          style={{ color: 'oklch(47.16% 0.073 211.70)' }}
        >
          Recent Folders
        </h2>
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
          <div
            key={folder.name}
            className="flex flex-col items-center p-4 bg-white border rounded-md hover:rounded-xl duration-150 hover:bg-background hover:shadow-md transition-all hover:scale-105 cursor-pointer"
          >
            <div className={`p-3 rounded-lg ${folder.color} mb-3`}>
              <IconFolder className="w-6 h-6" />
            </div>
            <span className="text-sm font-medium text-center">{folder.name}</span>
            <span className="text-sm text-neutral-800 text-center">{folder.fileCount} Files · Active</span>
          </div>
        ))}
      </div>
    </section>
  )
}