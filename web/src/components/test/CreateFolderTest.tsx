import { useState } from 'react';
import { useFolders } from '@repo/shadcn-ui/hooks/use-folders';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export function CreateFolderTest() {
  const [folderName, setFolderName] = useState('');
  const { operations, loading, error } = useFolders(null);

  // Override loading state - don't disable if just connecting
  const isReallyLoading = loading && folderName.trim() !== '';

  const handleCreateFolder = async () => {
    if (!folderName.trim() || !operations) return;
    
    try {
      await operations.createFolder(folderName.trim());
      setFolderName('');
      alert(`Folder "${folderName}" created successfully!`);
    } catch (err) {
      alert('Failed to create folder: ' + (err as Error).message);
    }
  };

  return (
    <div className="bg-blue-50 border border-blue-200 p-4 rounded-lg">
      <h3 className="font-semibold mb-3">Create New Folder (CloudStore Test)</h3>
      
      <div className="flex gap-2">
        <Input
          type="text"
          placeholder="Enter folder name..."
          value={folderName}
          onChange={(e) => setFolderName(e.target.value)}
          onKeyPress={(e) => e.key === 'Enter' && handleCreateFolder()}
          className="flex-1"
        />
        <Button 
          onClick={handleCreateFolder}
          disabled={!folderName.trim() || isReallyLoading}
        >
          {isReallyLoading ? 'Creating...' : 'Create Folder'}
        </Button>
      </div>

      {error && (
        <p className="text-red-600 text-sm mt-2">Error: {error}</p>
      )}

      <p className="text-sm text-gray-600 mt-2">
        ✨ This will create a folder in CloudStore database in real-time!
      </p>
    </div>
  );
}