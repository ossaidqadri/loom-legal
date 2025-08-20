import{c as s}from"./createLucideIcon.D8gB2ShY.js";import{r as i}from"./index.CY-HDqYb.js";/**
 * @license lucide-react v0.540.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const d=[["path",{d:"M15 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7Z",key:"1rqfz7"}],["path",{d:"M14 2v4a2 2 0 0 0 2 2h4",key:"tnqrlb"}],["path",{d:"M10 9H8",key:"b1mrlr"}],["path",{d:"M16 13H8",key:"t4e002"}],["path",{d:"M16 17H8",key:"z1uh3a"}]],h=s("file-text",d);function f(e,t,n){let r=new Set(t).add(void 0);return e.listen((c,a,u)=>{r.has(u)&&n(c,a,u)})}let l=(e,t)=>n=>{e.current!==n&&(e.current=n,t())};function m(e,{keys:t,deps:n=[e,t]}={}){let r=i.useRef();r.current=e.get();let c=i.useCallback(u=>(l(r,u)(e.value),t?.length>0?f(e,t,l(r,u)):e.listen(l(r,u))),n),a=()=>r.current;return i.useSyncExternalStore(c,a,a)}export{h as F,m as u};
