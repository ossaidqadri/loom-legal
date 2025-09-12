import { useEffect, useState } from "react";

export const useCollection = (collection: any, query: any) => {
    const [state, setState] = useState<any>(undefined);
    
    useEffect(() => {
        if (collection && query) {
            collection.watch(query, setState);
        }
    }, [collection, query]);
    
    useEffect(() => {
        console.log("collection changed", state);
    }, [state]);
    
    return state;
};