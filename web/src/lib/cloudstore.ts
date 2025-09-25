import CloudStore, { Adapters } from "cloudstore";
import { authActions, $authTokens, $currentUser } from '@/state/auth';

// Environment configuration
const CLOUDSTORE_CONFIG = {
    // URI: process?.env.CLOUDSTORE_URI || "http://localhost:8080",
    // TENANT_ID: process?.env.CLOUDSTORE_TENANT_ID || "lexa-demo",
    // ACCESS_KEY: process?.env.CLOUDSTORE_ACCESS_KEY || '',
    // DATABASE_NAME: process?.env.CLOUDSTORE_DB_NAME || "cloudstore-demo-lexa",

    URI: "http://localhost:8080",
    TENANT_ID: $currentUser.get()?.tenant_id,
    ACCESS_KEY: $authTokens.get()?.accessToken,
    DATABASE_NAME: "cloudstore-demo-lexa",
};

console.log(CLOUDSTORE_CONFIG);
// Validate required environment variables
// if (!CLOUDSTORE_CONFIG.ACCESS_KEY && process?.env.NODE_ENV === 'production') {
    // throw new Error('CLOUDSTORE_ACCESS_KEY is required in production');
// }
let cloudStore = new CloudStore({
    server: {
        uri: `${CLOUDSTORE_CONFIG.URI}`,
        access: {
            key: CLOUDSTORE_CONFIG.ACCESS_KEY,
            tenant_id: CLOUDSTORE_CONFIG.TENANT_ID
        },
        config: {
            upgradeToBackgroundSync: true,
        }
    },
    cache: {
        storage: {
            adapter: new Adapters.IndexedDB(`cloudstore.lexa.collection:1`)
        }
    },
    database: {
        name: CLOUDSTORE_CONFIG.DATABASE_NAME
    },
});

$authTokens.subscribe((e) => {
    cloudStore.destroy();

    console.log(cloudStore, e, $currentUser.get());
    cloudStore = new CloudStore({
        server: {
            uri: `${CLOUDSTORE_CONFIG.URI}`,
            access: {
                key: e?.accessToken,
                tenant_id: $currentUser.get()?.tenant_id,
            },
            config: {
                upgradeToBackgroundSync: true,
            }
        },
        cache: {
            storage: {
                adapter: new Adapters.IndexedDB(`cloudstore.lexa.collection:1`)
            }
        },
        database: {
            name: CLOUDSTORE_CONFIG.DATABASE_NAME
        },
    });
})


export default cloudStore;