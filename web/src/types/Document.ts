export interface IQuickAccessCollections {
    title: string, // 'Quick Access' || 'Collections'
    items: ICollection[]
}
interface ICollection {
    name: string,
    icon: string, // Will be fixed in future, fixed collection of icons.
    color: string,
    itemCount: number,
    category: string
}
const data = {
    title: 'Collections',
    items: [
        {
            name: 'Contracts',
            icon: 'folder-contracts',
            color: '#3B82F6', // Blue
            itemCount: 24,
            category: 'Active'
        },
        {
            name: 'Case Files',
            icon: 'folder-case',
            color: '#22C55E', // Green
            itemCount: 18,
            category: 'Active'
        },
        {
            name: 'Legal Briefs',
            icon: 'folder-briefs',
            color: '#FACC15', // Yellow
            itemCount: 12,
            category: 'Drafts'
        },
        {
            name: 'Clients Docs',
            icon: 'folder-client',
            color: '#F87171', // Red
            itemCount: 36,
            category: 'Confidential'
        }
    ]
}