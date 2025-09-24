import CloudStore, { Adapters } from "cloudstore";

// Environment configuration
const CLOUDSTORE_CONFIG = {
    URI: process.env.CLOUDSTORE_URI || "http://localhost:8080",
    TENANT_ID: process.env.CLOUDSTORE_TENANT_ID || "12",
    ACCESS_KEY: process.env.CLOUDSTORE_ACCESS_KEY || '',
    DATABASE_NAME: process.env.CLOUDSTORE_DB_NAME || "cloudstore-demo-lexa",
};

// Validate required environment variables
if (!CLOUDSTORE_CONFIG.ACCESS_KEY && process.env.NODE_ENV === 'production') {
    throw new Error('CLOUDSTORE_ACCESS_KEY is required in production');
}

const cloudStore = new CloudStore({ 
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


export default cloudStore;