// Shim for @tiptap/extension-table — provides default export for packages that expect it
// tiptap-pagination-plus v1.1.7 does `import Table from "@tiptap/extension-table"`
// but @tiptap/extension-table v3.x has no default export.
import { Table } from "@tiptap/extension-table";
export default Table;
export { Table };
