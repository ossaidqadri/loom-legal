import React from 'react'
import { Home, Folder, File } from 'lucide-react'
import {
  Breadcrumb,
  BreadcrumbList,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb"

interface BreadcrumbSegment {
  label: string
  href?: string
  icon?: React.ComponentType<{ className?: string }>
}

interface BreadcrumbNavigationProps {
  pathname?: string
}

export function BreadcrumbNavigation({ pathname }: BreadcrumbNavigationProps) {
  // Use provided pathname or fallback to current location in browser
  const currentPath = pathname || (typeof window !== 'undefined' ? window.location.pathname : '/dashboard')
  
  // Generate breadcrumb segments based on current path
  const generateBreadcrumbs = (): BreadcrumbSegment[] => {
    const segments: BreadcrumbSegment[] = [
      { label: 'Dashboard', href: '/dashboard', icon: Home }
    ]
    
    const pathSegments = currentPath.split('/').filter(Boolean)
    
    // Skip 'dashboard' if it's the first segment
    const relevantSegments = pathSegments[0] === 'dashboard' ? pathSegments.slice(1) : pathSegments
    
    relevantSegments.forEach((segment, index) => {
      const isLast = index === relevantSegments.length - 1
      const href = isLast ? undefined : `/dashboard/${relevantSegments.slice(0, index + 1).join('/')}`
      
      // Determine appropriate icon and label
      let icon: React.ComponentType<{ className?: string }> | undefined
      let label = segment
      
      if (segment === 'folder' || segment.startsWith('folder-')) {
        icon = Folder
        label = 'Folder'
      } else if (segment === 'file' || segment.startsWith('file-')) {
        icon = File
        label = 'File'
      } else {
        // Capitalize first letter and replace hyphens with spaces
        label = segment.charAt(0).toUpperCase() + segment.slice(1).replace(/-/g, ' ')
      }
      
      segments.push({ label, href, icon })
    })
    
    return segments
  }
  
  const breadcrumbs = generateBreadcrumbs()
  
  // Don't show breadcrumbs if we're just on the dashboard root
  if (breadcrumbs.length <= 1) {
    return null
  }
  
  return (
    <Breadcrumb>
      <BreadcrumbList>
        {breadcrumbs.map((segment, index) => {
          const isLast = index === breadcrumbs.length - 1
          const Icon = segment.icon
          
          return (
            <React.Fragment key={`${segment.label}-${index}`}>
              <BreadcrumbItem>
                {isLast ? (
                  <BreadcrumbPage className="flex items-center gap-1.5">
                    {Icon && <Icon className="h-3.5 w-3.5" />}
                    {segment.label}
                  </BreadcrumbPage>
                ) : (
                  <BreadcrumbLink 
                    href={segment.href} 
                    className="flex items-center gap-1.5"
                  >
                    {Icon && <Icon className="h-3.5 w-3.5" />}
                    {segment.label}
                  </BreadcrumbLink>
                )}
              </BreadcrumbItem>
              {!isLast && <BreadcrumbSeparator />}
            </React.Fragment>
          )
        })}
      </BreadcrumbList>
    </Breadcrumb>
  )
}