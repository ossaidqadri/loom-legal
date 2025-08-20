export interface IFolderItem {
    name: string,
    tags: string[],
    category: string,
    id: string,
    meta: {
        fileCount: number,
        color: string,
        icon?: string,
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
    timestamp: {
        createdAt: Date | string | number
    },
    meta: {
        showPreview?: boolean,
        preview: IFilePreviewIcon | IFilePreviewImage,
        type: {
            mime: string,
        }
    }
}
