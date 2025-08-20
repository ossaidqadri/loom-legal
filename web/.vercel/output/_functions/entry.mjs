import { renderers } from './renderers.mjs';
import { c as createExports, s as serverEntrypointModule } from './chunks/_@astrojs-ssr-adapter_2YN3o8s5.mjs';
import { manifest } from './manifest_CWKO_fCX.mjs';

const serverIslandMap = new Map();;

const _page0 = () => import('./pages/_image.astro.mjs');
const _page1 = () => import('./pages/ai.astro.mjs');
const _page2 = () => import('./pages/auth/login.astro.mjs');
const _page3 = () => import('./pages/auth/onboard.astro.mjs');
const _page4 = () => import('./pages/dashboard.astro.mjs');
const _page5 = () => import('./pages/document/_id_.astro.mjs');
const _page6 = () => import('./pages/file/_id_.astro.mjs');
const _page7 = () => import('./pages/folder/_id_.astro.mjs');
const _page8 = () => import('./pages/judgments.astro.mjs');
const _page9 = () => import('./pages/new.astro.mjs');
const _page10 = () => import('./pages/statutes.astro.mjs');
const _page11 = () => import('./pages/index.astro.mjs');
const pageMap = new Map([
    ["node_modules/astro/dist/assets/endpoint/generic.js", _page0],
    ["src/pages/ai.astro", _page1],
    ["src/pages/auth/login.astro", _page2],
    ["src/pages/auth/onboard.astro", _page3],
    ["src/pages/dashboard.astro", _page4],
    ["src/pages/document/[id].astro", _page5],
    ["src/pages/file/[id].astro", _page6],
    ["src/pages/folder/[id].astro", _page7],
    ["src/pages/judgments.astro", _page8],
    ["src/pages/new.astro", _page9],
    ["src/pages/statutes.astro", _page10],
    ["src/pages/index.astro", _page11]
]);

const _manifest = Object.assign(manifest, {
    pageMap,
    serverIslandMap,
    renderers,
    actions: () => import('./_noop-actions.mjs'),
    middleware: () => import('./_noop-middleware.mjs')
});
const _args = {
    "middlewareSecret": "0d677d7c-bd0c-45df-8d08-4cdfeddbe1d7",
    "skewProtection": false
};
const _exports = createExports(_manifest, _args);
const __astrojsSsrVirtualEntry = _exports.default;
const _start = 'start';
if (Object.prototype.hasOwnProperty.call(serverEntrypointModule, _start)) ;

export { __astrojsSsrVirtualEntry as default, pageMap };
