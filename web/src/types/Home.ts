export interface IFolderItem {
    name: string,
    tags: string[],
    category: string,
    id: string,
    parents: string[],
    meta: {
        fileCount: number,
        color: string,
        icon?: string,
    },
    permissions: {
        owner: string,
        canRead: boolean,
        canWrite: boolean,
        canDelete: boolean,
        sharedWith?: IFolderSharedWithItem[]
    },
    timestamp: {
        createdAt: Date | string | number,
        updatedAt: Date | string | number
    }
}
interface IFilePreviewImage {
    type: 'image',
    src: string,
    srcset?: string[], // srcset
}
interface IFilePreviewIcon {
    type: 'icon',
    color: string,
    icon?: string,
}
interface IFileSharedWithItem {
    id: string,
    access: 'editor' | 'viewer' // Currently only viewer is used
}

interface IFolderSharedWithItem {
    id: string,
    access: 'editor' | 'viewer' | 'admin'
}
export interface IFileItem {
    name: string,
    tags: string[],
    id: string,
    owner: string,
    sharing?: {
        isShared: boolean,
        sharedWith: IFileSharedWithItem[]
    },
    location: IFolderItem['id'], // IFolderItem.id
    parents: string[],
    timestamp: {
        createdAt: Date | string | number,
        updatedAt: Date | string | number
    },
    permissions: {
        canRead: boolean,
        canWrite: boolean,
        canDelete: boolean
    },
    size?: number, // in bytes
    meta: {
        showPreview?: boolean,
        preview: IFilePreviewIcon | IFilePreviewImage,
        type: {
            mime: string,
            extension: string
        }
    }
}
