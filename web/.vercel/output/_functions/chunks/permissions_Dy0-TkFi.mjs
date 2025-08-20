const folderDataMap = {
  "folder-1": () => import('./project-documents_CVWuJ2qF.mjs').then((m) => m.default),
  "folder-2": () => import('./holiday-photos_BQaGq4xf.mjs').then((m) => m.default),
  "folder-3": () => import('./design-assets_B9JLm8O_.mjs').then((m) => m.default),
  "folder-4": () => import('./financial-records_DtYMIiqt.mjs').then((m) => m.default)
};
async function getFolderData(folderId) {
  const loader = folderDataMap[folderId];
  if (!loader) {
    return null;
  }
  try {
    return await loader();
  } catch (error) {
    console.error(`Failed to load folder data for ${folderId}:`, error);
    return null;
  }
}
function formatFileSize(bytes) {
  if (bytes === 0) return "0 Bytes";
  const k = 1024;
  const sizes = ["Bytes", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
}

const CURRENT_USER = "user-a";
function getFolderPermissions(folder, userId = CURRENT_USER) {
  const isOwner = folder.permissions.owner === userId;
  if (isOwner) {
    return {
      canRead: true,
      canWrite: true,
      canDelete: true,
      canShare: true,
      isOwner: true
    };
  }
  const sharedWith = folder.permissions.sharedWith?.find((user) => user.id === userId);
  if (sharedWith) {
    return {
      canRead: true,
      canWrite: sharedWith.access === "editor" || sharedWith.access === "admin",
      canDelete: sharedWith.access === "admin",
      canShare: sharedWith.access === "admin",
      isOwner: false
    };
  }
  return {
    canRead: false,
    canWrite: false,
    canDelete: false,
    canShare: false,
    isOwner: false
  };
}
function getFilePermissions(file, userId = CURRENT_USER) {
  const isOwner = file.owner === userId;
  if (isOwner) {
    return {
      canRead: true,
      canWrite: true,
      canDelete: true,
      canShare: true,
      isOwner: true
    };
  }
  const sharedWith = file.sharing?.sharedWith?.find((user) => user.id === userId);
  if (sharedWith) {
    return {
      canRead: true,
      canWrite: sharedWith.access === "editor",
      canDelete: false,
      // Files can only be deleted by owner
      canShare: false,
      // Files can only be shared by owner
      isOwner: false
    };
  }
  return {
    canRead: false,
    canWrite: false,
    canDelete: false,
    canShare: false,
    isOwner: false
  };
}
function getUserDisplayName(userId) {
  const userMap = {
    "user-a": "John Doe",
    "user-b": "Jane Smith",
    "user-c": "Mike Johnson",
    "user-d": "Sarah Wilson",
    "user-family": "Family Members"
  };
  return userMap[userId] || userId;
}
function getAccessLevelDisplay(access) {
  const accessMap = {
    "viewer": "Can View",
    "editor": "Can Edit",
    "admin": "Admin"
  };
  return accessMap[access] || access;
}
function getPermissionSummary(permissions) {
  if (permissions.isOwner) return "Owner";
  if (permissions.canWrite) return "Editor";
  if (permissions.canRead) return "Viewer";
  return "No Access";
}

export { getUserDisplayName as a, getPermissionSummary as b, getAccessLevelDisplay as c, getFolderPermissions as d, getFolderData as e, formatFileSize as f, getFilePermissions as g };
