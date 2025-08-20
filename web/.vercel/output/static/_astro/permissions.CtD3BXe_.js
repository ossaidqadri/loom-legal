import{c as u}from"./createReactComponent.Ba_lCUPx.js";/**
 * @license @tabler/icons-react v3.34.1 - MIT
 *
 * This source code is licensed under the MIT license.
 * See the LICENSE file in the root directory of this source tree.
 */const _=[["path",{d:"M7 7h-1a2 2 0 0 0 -2 2v9a2 2 0 0 0 2 2h9a2 2 0 0 0 2 -2v-1",key:"svg-0"}],["path",{d:"M20.385 6.585a2.1 2.1 0 0 0 -2.97 -2.97l-8.415 8.385v3h3l8.385 -8.415z",key:"svg-1"}],["path",{d:"M16 5l3 3",key:"svg-2"}]],P=u("outline","edit","Edit",_);/**
 * @license @tabler/icons-react v3.34.1 - MIT
 *
 * This source code is licensed under the MIT license.
 * See the LICENSE file in the root directory of this source tree.
 */const M=[["path",{d:"M10 12a2 2 0 1 0 4 0a2 2 0 0 0 -4 0",key:"svg-0"}],["path",{d:"M21 12c-2.4 4 -5.4 6 -9 6c-3.6 0 -6.6 -2 -9 -6c2.4 -4 5.4 -6 9 -6c3.6 0 6.6 2 9 6",key:"svg-1"}]],W=u("outline","eye","Eye",M);/**
 * @license @tabler/icons-react v3.34.1 - MIT
 *
 * This source code is licensed under the MIT license.
 * See the LICENSE file in the root directory of this source tree.
 */const w=[["path",{d:"M6 12m-3 0a3 3 0 1 0 6 0a3 3 0 1 0 -6 0",key:"svg-0"}],["path",{d:"M18 6m-3 0a3 3 0 1 0 6 0a3 3 0 1 0 -6 0",key:"svg-1"}],["path",{d:"M18 18m-3 0a3 3 0 1 0 6 0a3 3 0 1 0 -6 0",key:"svg-2"}],["path",{d:"M8.7 10.7l6.6 -3.4",key:"svg-3"}],["path",{d:"M8.7 13.3l6.6 3.4",key:"svg-4"}]],N=u("outline","share","Share",w);/**
 * @license @tabler/icons-react v3.34.1 - MIT
 *
 * This source code is licensed under the MIT license.
 * See the LICENSE file in the root directory of this source tree.
 */const E=[["path",{d:"M7.5 7.5m-1 0a1 1 0 1 0 2 0a1 1 0 1 0 -2 0",key:"svg-0"}],["path",{d:"M3 6v5.172a2 2 0 0 0 .586 1.414l7.71 7.71a2.41 2.41 0 0 0 3.408 0l5.592 -5.592a2.41 2.41 0 0 0 0 -3.408l-7.71 -7.71a2 2 0 0 0 -1.414 -.586h-5.172a3 3 0 0 0 -3 3z",key:"svg-1"}]],A=u("outline","tag","Tag",E);/**
 * @license @tabler/icons-react v3.34.1 - MIT
 *
 * This source code is licensed under the MIT license.
 * See the LICENSE file in the root directory of this source tree.
 */const k=[["path",{d:"M9 7m-4 0a4 4 0 1 0 8 0a4 4 0 1 0 -8 0",key:"svg-0"}],["path",{d:"M3 21v-2a4 4 0 0 1 4 -4h4a4 4 0 0 1 4 4v2",key:"svg-1"}],["path",{d:"M16 3.13a4 4 0 0 1 0 7.75",key:"svg-2"}],["path",{d:"M21 21v-2a4 4 0 0 0 -3 -3.85",key:"svg-3"}]],F=u("outline","users","Users",k),S="modulepreload",O=function(e){return"/"+e},p={},h=function(t,r,a){let c=Promise.resolve();if(r&&r.length>0){let i=function(n){return Promise.all(n.map(l=>Promise.resolve(l).then(d=>({status:"fulfilled",value:d}),d=>({status:"rejected",reason:d}))))};document.getElementsByTagName("link");const s=document.querySelector("meta[property=csp-nonce]"),m=s?.nonce||s?.getAttribute("nonce");c=i(r.map(n=>{if(n=O(n),n in p)return;p[n]=!0;const l=n.endsWith(".css"),d=l?'[rel="stylesheet"]':"";if(document.querySelector(`link[href="${n}"]${d}`))return;const o=document.createElement("link");if(o.rel=l?"stylesheet":S,l||(o.as="script"),o.crossOrigin="",o.href=n,m&&o.setAttribute("nonce",m),document.head.appendChild(o),l)return new Promise((g,y)=>{o.addEventListener("load",g),o.addEventListener("error",()=>y(new Error(`Unable to preload CSS for ${n}`)))})}))}function f(i){const s=new Event("vite:preloadError",{cancelable:!0});if(s.payload=i,window.dispatchEvent(s),!s.defaultPrevented)throw i}return c.then(i=>{for(const s of i||[])s.status==="rejected"&&f(s.reason);return t().catch(f)})},R={"folder-1":()=>h(()=>import("./project-documents.DLjpwi1L.js"),[]).then(e=>e.default),"folder-2":()=>h(()=>import("./holiday-photos.5JUrm9ax.js"),[]).then(e=>e.default),"folder-3":()=>h(()=>import("./design-assets.DWXzCR3g.js"),[]).then(e=>e.default),"folder-4":()=>h(()=>import("./financial-records.4iUH-ZjJ.js"),[]).then(e=>e.default)};async function L(e){const t=R[e];if(!t)return null;try{return await t()}catch(r){return console.error(`Failed to load folder data for ${e}:`,r),null}}function T(e){if(e===0)return"0 Bytes";const t=1024,r=["Bytes","KB","MB","GB"],a=Math.floor(Math.log(e)/Math.log(t));return parseFloat((e/Math.pow(t,a)).toFixed(2))+" "+r[a]}const v="user-a";function U(e,t=v){if(e.permissions.owner===t)return{canRead:!0,canWrite:!0,canDelete:!0,canShare:!0,isOwner:!0};const a=e.permissions.sharedWith?.find(c=>c.id===t);return a?{canRead:!0,canWrite:a.access==="editor"||a.access==="admin",canDelete:a.access==="admin",canShare:a.access==="admin",isOwner:!1}:{canRead:!1,canWrite:!1,canDelete:!1,canShare:!1,isOwner:!1}}function $(e,t=v){if(e.owner===t)return{canRead:!0,canWrite:!0,canDelete:!0,canShare:!0,isOwner:!0};const a=e.sharing?.sharedWith?.find(c=>c.id===t);return a?{canRead:!0,canWrite:a.access==="editor",canDelete:!1,canShare:!1,isOwner:!1}:{canRead:!1,canWrite:!1,canDelete:!1,canShare:!1,isOwner:!1}}function C(e){return{"user-a":"John Doe","user-b":"Jane Smith","user-c":"Mike Johnson","user-d":"Sarah Wilson","user-family":"Family Members"}[e]||e}function B(e){return{viewer:"Can View",editor:"Can Edit",admin:"Admin"}[e]||e}function I(e){return e.isOwner?"Owner":e.canWrite?"Editor":e.canRead?"Viewer":"No Access"}export{F as I,W as a,N as b,P as c,A as d,C as e,T as f,$ as g,I as h,B as i,U as j,L as k};
