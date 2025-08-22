import React from 'react'
import { X, Download, Upload, Copy, Trash, FolderOpen } from 'lucide-react'
import { Progress } from "@/components/ui/progress"
import { Button } from "@/components/ui/button"
import { cn } from "@/lib/utils"

interface FileOperation {
  id: string
  type: 'upload' | 'download' | 'copy' | 'delete' | 'move'
  fileName: string
  progress: number
  status: 'in-progress' | 'completed' | 'error'
  error?: string
}

interface FileOperationsProgressProps {
  operations: FileOperation[]
  onCancel?: (operationId: string) => void
  onDismiss?: (operationId: string) => void
  className?: string
}

const getOperationIcon = (type: FileOperation['type']) => {
  switch (type) {
    case 'upload':
      return Upload
    case 'download':
      return Download
    case 'copy':
      return Copy
    case 'delete':
      return Trash
    case 'move':
      return FolderOpen
    default:
      return Download
  }
}

const getOperationText = (type: FileOperation['type']) => {
  switch (type) {
    case 'upload':
      return 'Uploading'
    case 'download':
      return 'Downloading'
    case 'copy':
      return 'Copying'
    case 'delete':
      return 'Deleting'
    case 'move':
      return 'Moving'
    default:
      return 'Processing'
  }
}

export function FileOperationsProgress({
  operations,
  onCancel,
  onDismiss,
  className
}: FileOperationsProgressProps) {
  if (operations.length === 0) return null

  return (
    <div className={cn("fixed bottom-4 right-4 z-50 space-y-2", className)}>
      {operations.map((operation) => {
        const Icon = getOperationIcon(operation.type)
        const operationText = getOperationText(operation.type)
        
        return (
          <div
            key={operation.id}
            className="bg-background border rounded-lg shadow-lg p-4 w-80 animate-in slide-in-from-bottom-2"
          >
            <div className="flex items-start gap-3">
              <div className={cn(
                "flex-shrink-0 p-2 rounded-full",
                operation.status === 'error' ? "bg-destructive/10 text-destructive" :
                operation.status === 'completed' ? "bg-green-100 text-green-600" :
                "bg-primary/10 text-primary"
              )}>
                <Icon className="h-4 w-4" />
              </div>
              
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-medium truncate">
                      {operation.fileName}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {operation.status === 'error' ? (
                        <span className="text-destructive">
                          Error: {operation.error || 'Operation failed'}
                        </span>
                      ) : operation.status === 'completed' ? (
                        `${operationText} complete`
                      ) : (
                        `${operationText}... ${Math.round(operation.progress)}%`
                      )}
                    </p>
                  </div>
                  
                  <div className="flex items-center gap-1 ml-2">
                    {operation.status === 'in-progress' && onCancel && (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-6 w-6 p-0"
                        onClick={() => onCancel(operation.id)}
                        aria-label="Cancel operation"
                      >
                        <X className="h-3 w-3" />
                      </Button>
                    )}
                    
                    {(operation.status === 'completed' || operation.status === 'error') && onDismiss && (
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-6 w-6 p-0"
                        onClick={() => onDismiss(operation.id)}
                        aria-label="Dismiss notification"
                      >
                        <X className="h-3 w-3" />
                      </Button>
                    )}
                  </div>
                </div>
                
                {operation.status === 'in-progress' && (
                  <div className="mt-2">
                    <Progress 
                      value={operation.progress} 
                      className="h-2"
                    />
                  </div>
                )}
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}

// Hook for managing file operations
export function useFileOperations() {
  const [operations, setOperations] = React.useState<FileOperation[]>([])

  const startOperation = React.useCallback((
    type: FileOperation['type'],
    fileName: string,
    operationId?: string
  ) => {
    const id = operationId || `${type}-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
    
    setOperations(prev => [...prev, {
      id,
      type,
      fileName,
      progress: 0,
      status: 'in-progress'
    }])
    
    return id
  }, [])

  const updateProgress = React.useCallback((operationId: string, progress: number) => {
    setOperations(prev => prev.map(op => 
      op.id === operationId 
        ? { ...op, progress: Math.max(0, Math.min(100, progress)) }
        : op
    ))
  }, [])

  const completeOperation = React.useCallback((operationId: string) => {
    setOperations(prev => prev.map(op => 
      op.id === operationId 
        ? { ...op, progress: 100, status: 'completed' as const }
        : op
    ))
    
    // Auto-dismiss completed operations after 3 seconds
    setTimeout(() => {
      setOperations(prev => prev.filter(op => op.id !== operationId))
    }, 3000)
  }, [])

  const failOperation = React.useCallback((operationId: string, error: string) => {
    setOperations(prev => prev.map(op => 
      op.id === operationId 
        ? { ...op, status: 'error' as const, error }
        : op
    ))
  }, [])

  const cancelOperation = React.useCallback((operationId: string) => {
    setOperations(prev => prev.filter(op => op.id !== operationId))
  }, [])

  const dismissOperation = React.useCallback((operationId: string) => {
    setOperations(prev => prev.filter(op => op.id !== operationId))
  }, [])

  return {
    operations,
    startOperation,
    updateProgress,
    completeOperation,
    failOperation,
    cancelOperation,
    dismissOperation
  }
}