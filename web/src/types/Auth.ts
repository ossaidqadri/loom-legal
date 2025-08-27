export interface IUser {
    displayName: string | null;
    email: string | null;
    photoURL: string | null;
    id: string;
    '@meta': { 
        isPremium: boolean,
    } 
}

export { IUser as default };
