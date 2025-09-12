import CloudStore, { Adapters } from "cloudstore/source/client/build/esm/index.js";

const cloudStore = new CloudStore({
    server: {
        uri: "http://localhost:8080?tenant_id=12",
        access: {
            key: "eyJhbGciOiJFUzI1NiIsInR5cCI6IkpXVCJ9.eyJzdWIiOiIxMjM0NTY3ODkwIiwibmFtZSI6IkpvaG4gRG9lIiwiYWRtaW4iOnRydWUsImlhdCI6MTUxNjIzOTAyMn0.tyh-VfuzIxCyGYDlkBA7DfyjrqmSHu6pQ2hoZuFqUSLPNY2N0mpHb3nk5K17HWP_3cYHBw7AhHale5wky6-sVA"
        },
        config: {
            upgradeToBackgroundSync: true,
        }
    },
    cache: {
        storage: {
            adapter: new Adapters.IndexedDB("cloudstore.demo.collection:1")
        }
    },
    database: {
        name: "cloudstore-demo"
    },
});

console.log(cloudStore);

export default cloudStore;