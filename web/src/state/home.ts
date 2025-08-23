
import type { IQuickAccessCollections } from '@/types/Document';
import { atom } from 'nanostores';

export const $UseQuickAccessCollections = atom<IQuickAccessCollections & { loaded: boolean }>({
    title: '',
    items: [],
    loaded: false,
});

export const $DocumentCreatorState = atom<{
    items: Array<{
        id: string;
        title: string;
        description: string;
        category: string;
        tags: string[];
    }>
} & { loaded: boolean }>({
    loaded: false,
    items: []
});