import{j as e,c as w}from"./utils.C2pfG7zm.js";import{r as i}from"./index.CY-HDqYb.js";import{B as k}from"./button.wHOH_HpT.js";import{S as G,D as Q,a as X,b as Y,c as F}from"./dropdown-menu.B1PKOBvq.js";import{P as $}from"./plus.XH2WPv7c.js";import{c as T}from"./createLucideIcon.D8gB2ShY.js";import{i as J,j as Z,k as ee,X as te}from"./avatar.CA4rDHFJ.js";import{S as ne,a as se,b as ae,c as re,d as oe}from"./select.BbzC0XMO.js";import{T as ie}from"./textarea.Dd1ilVNZ.js";import{I as ce}from"./IconScale.ixA8OJPB.js";import"./index.CbjSgxC6.js";import"./index.BoFeahe5.js";import"./index.BvNfZMHe.js";import"./index.BkuZF320.js";import"./Combination.DSqgSVgL.js";import"./index.B9uuRswE.js";import"./index._jwPXfs7.js";import"./createReactComponent.Ba_lCUPx.js";/**
 * @license lucide-react v0.540.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const le=[["path",{d:"M12 5v14",key:"s699le"}],["path",{d:"m19 12-7 7-7-7",key:"1idqje"}]],me=T("arrow-down",le);/**
 * @license lucide-react v0.540.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const de=[["circle",{cx:"12",cy:"12",r:"1",key:"41hilf"}],["circle",{cx:"19",cy:"12",r:"1",key:"1wjl8i"}],["circle",{cx:"5",cy:"12",r:"1",key:"1pcz8c"}]],ue=T("ellipsis",de);/**
 * @license lucide-react v0.540.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const pe=[["path",{d:"M21 12a9 9 0 1 1-6.219-8.56",key:"13zald"}]],fe=T("loader-circle",pe);/**
 * @license lucide-react v0.540.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const he=[["path",{d:"M2.992 16.342a2 2 0 0 1 .094 1.167l-1.065 3.29a1 1 0 0 0 1.236 1.168l3.413-.998a2 2 0 0 1 1.099.092 10 10 0 1 0-4.777-4.719",key:"1sd12s"}]],ge=T("message-circle",he);/**
 * @license lucide-react v0.540.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const xe=[["path",{d:"M14.536 21.686a.5.5 0 0 0 .937-.024l6.5-19a.496.496 0 0 0-.635-.635l-19 6.5a.5.5 0 0 0-.024.937l7.93 3.18a2 2 0 0 1 1.112 1.11z",key:"1ffxy3"}],["path",{d:"m21.854 2.147-10.94 10.939",key:"12cjpa"}]],ve=T("send",xe);/**
 * @license lucide-react v0.540.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const ye=[["path",{d:"M12 3H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7",key:"1m0v6g"}],["path",{d:"M18.375 2.625a1 1 0 0 1 3 3l-9.013 9.014a2 2 0 0 1-.853.505l-2.873.84a.5.5 0 0 1-.62-.62l.84-2.873a2 2 0 0 1 .506-.852z",key:"ohrbg2"}]],we=T("square-pen",ye);/**
 * @license lucide-react v0.540.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const be=[["rect",{width:"18",height:"18",x:"3",y:"3",rx:"2",key:"afitv7"}]],je=T("square",be);/**
 * @license lucide-react v0.540.0 - ISC
 *
 * This source code is licensed under the ISC license.
 * See the LICENSE file in the root directory of this source tree.
 */const Ne=[["path",{d:"M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6",key:"miytrc"}],["path",{d:"M3 6h18",key:"d0wm0j"}],["path",{d:"M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2",key:"e791ji"}]],Se=T("trash",Ne),Te=({onNewChat:n,onSelectChat:s,currentChatId:c})=>{const[m,l]=i.useState([{id:"1",title:"Legal Case Analysis",timestamp:new Date,preview:"I need help analyzing a contract dispute case..."},{id:"2",title:"Contract Review Help",timestamp:new Date(Date.now()-864e5),preview:"Can you help me review this employment contract?"},{id:"3",title:"Statute Research",timestamp:new Date(Date.now()-1728e5),preview:"What are the latest updates on data protection laws?"},{id:"4",title:"Document Drafting",timestamp:new Date(Date.now()-2592e5),preview:"Help me draft a non-disclosure agreement..."},{id:"5",title:"Property Law Query",timestamp:new Date(Date.now()-3456e5),preview:"Questions about property transfer regulations"},{id:"6",title:"Corporate Compliance",timestamp:new Date(Date.now()-432e6),preview:"Need guidance on corporate governance compliance"}]),h=(d,v)=>{v.stopPropagation(),l(p=>p.filter(x=>x.id!==d))},u=(d,v)=>{v.stopPropagation();const p=prompt("Enter new chat title:");p&&p.trim()&&l(x=>x.map(t=>t.id===d?{...t,title:p.trim()}:t))};return e.jsxs("div",{className:"flex h-full w-80 flex-col border-r bg-neutral-200",children:[e.jsxs("div",{className:"flex items-center justify-between border-b p-4",children:[e.jsx("div",{className:"flex items-center gap-2",children:e.jsx("h2",{className:"text-lg font-semibold",children:"Lexa"})}),e.jsx(k,{onClick:n,size:"sm",variant:"ghost",className:"h-8 w-8 p-0",children:e.jsx($,{className:"h-4 w-4"})})]}),e.jsx("div",{className:"p-2 border-b",children:e.jsxs(k,{onClick:n,variant:"ghost",className:"w-full justify-start font-normal",children:[e.jsx($,{className:"mr-2 h-4 w-4"}),"New chat"]})}),e.jsx("div",{className:"px-3 py-2 border-b",children:e.jsx("div",{className:"space-y-1",children:e.jsxs(k,{variant:"ghost",className:"w-full justify-start font-normal text-sm",children:[e.jsx(ge,{className:"mr-2 h-4 w-4"}),"Chats"]})})}),e.jsx("div",{className:"px-3 py-2 text-xs font-medium text-muted-foreground uppercase tracking-wider",children:"Recents"}),e.jsx(G,{className:"flex-1",children:e.jsx("div",{className:"px-2 space-y-1",children:m.map(d=>e.jsxs("div",{onClick:()=>s(d.id),className:`group relative flex cursor-pointer items-center rounded-md px-2 py-2 text-sm hover:bg-accent transition-colors ${c===d.id?"bg-accent":""}`,children:[e.jsx("div",{className:"flex-1 min-w-0 truncate",children:d.title}),e.jsxs(Q,{children:[e.jsx(X,{asChild:!0,children:e.jsx(k,{variant:"ghost",size:"sm",className:"h-6 w-6 p-0 opacity-0 group-hover:opacity-100 transition-opacity",children:e.jsx(ue,{className:"h-3 w-3"})})}),e.jsxs(Y,{align:"end",children:[e.jsxs(F,{onClick:v=>u(d.id,v),children:[e.jsx(we,{className:"h-4 w-4 mr-2"}),"Rename"]}),e.jsxs(F,{onClick:v=>h(d.id,v),className:"text-destructive",children:[e.jsx(Se,{className:"h-4 w-4 mr-2"}),"Delete"]})]})]})]},d.id))})}),e.jsx("div",{className:"border-t p-4",children:e.jsx("div",{className:"flex items-center",children:e.jsx("span",{className:"text-sm text-muted-foreground",children:"Lexa Legal"})})})]})};/*!---------------------------------------------------------------------------------------------
 *  Copyright (c) StackBlitz. All rights reserved.
 *  Licensed under the MIT License. See License.txt in the project root for license information.
 *--------------------------------------------------------------------------------------------*/const Ce={damping:.7,stiffness:.05,mass:1.25},Ie=70,De=1e3/60,ke=350;let L=!1;globalThis.document?.addEventListener("mousedown",()=>{L=!0});globalThis.document?.addEventListener("mouseup",()=>{L=!1});globalThis.document?.addEventListener("click",()=>{L=!1});const Ae=(n={})=>{const[s,c]=i.useState(!1),[m,l]=i.useState(n.initial!==!1),[h,u]=i.useState(!1),d=i.useRef(null);d.current=n;const v=i.useCallback(()=>{if(!L)return!1;const o=window.getSelection();if(!o||!o.rangeCount)return!1;const a=o.getRangeAt(0);return a.commonAncestorContainer.contains(f.current)||f.current?.contains(a.commonAncestorContainer)},[]),p=i.useCallback(o=>{t.isAtBottom=o,l(o)},[]),x=i.useCallback(o=>{t.escapedFromLock=o,c(o)},[]),t=i.useMemo(()=>{let o;return{escapedFromLock:s,isAtBottom:m,resizeDifference:0,accumulated:0,velocity:0,listeners:new Set,get scrollTop(){return f.current?.scrollTop??0},set scrollTop(a){f.current&&(f.current.scrollTop=a,t.ignoreScrollToTop=f.current.scrollTop)},get targetScrollTop(){return!f.current||!j.current?0:f.current.scrollHeight-1-f.current.clientHeight},get calculatedTargetScrollTop(){if(!f.current||!j.current)return 0;const{targetScrollTop:a}=this;if(!n.targetScrollTop)return a;if(o?.targetScrollTop===a)return o.calculatedScrollTop;const r=Math.max(Math.min(n.targetScrollTop(a,{scrollElement:f.current,contentElement:j.current}),a),0);return o={targetScrollTop:a,calculatedScrollTop:r},requestAnimationFrame(()=>{o=void 0}),r},get scrollDifference(){return this.calculatedTargetScrollTop-this.scrollTop},get isNearBottom(){return this.scrollDifference<=Ie}}},[]),N=i.useCallback((o={})=>{typeof o=="string"&&(o={animation:o}),o.preserveScrollPosition||p(!0);const a=Date.now()+(Number(o.wait)||0),r=_(d.current,o.animation),{ignoreEscapes:g=!1}=o;let y,S=t.calculatedTargetScrollTop;o.duration instanceof Promise?o.duration.finally(()=>{y=Date.now()}):y=a+(o.duration??0);const D=async()=>{const P=new Promise(requestAnimationFrame).then(()=>{if(!t.isAtBottom)return t.animation=void 0,!1;const{scrollTop:A}=t,z=performance.now(),U=(z-(t.lastTick??z))/De;if(t.animation||(t.animation={behavior:r,promise:P,ignoreEscapes:g}),t.animation.behavior===r&&(t.lastTick=z),v()||a>Date.now())return D();if(A<Math.min(S,t.calculatedTargetScrollTop)){if(t.animation?.behavior===r){if(r==="instant")return t.scrollTop=t.calculatedTargetScrollTop,D();t.velocity=(r.damping*t.velocity+r.stiffness*t.scrollDifference)/r.mass,t.accumulated+=t.velocity*U,t.scrollTop+=t.accumulated,t.scrollTop!==A&&(t.accumulated=0)}return D()}return y>Date.now()?(S=t.calculatedTargetScrollTop,D()):(t.animation=void 0,t.scrollTop<t.calculatedTargetScrollTop?N({animation:_(d.current,d.current.resize),ignoreEscapes:g,duration:Math.max(0,y-Date.now())||void 0}):t.isAtBottom)});return P.then(A=>(requestAnimationFrame(()=>{t.animation||(t.lastTick=void 0,t.velocity=0)}),A))};return o.wait!==!0&&(t.animation=void 0),t.animation?.behavior===r?t.animation.promise:D()},[p,v,t]),b=i.useCallback(()=>{x(!0),p(!1)},[x,p]),C=i.useCallback(({target:o})=>{if(o!==f.current)return;const{scrollTop:a,ignoreScrollToTop:r}=t;let{lastScrollTop:g=a}=t;t.lastScrollTop=a,t.ignoreScrollToTop=void 0,r&&r>a&&(g=r),u(t.isNearBottom),setTimeout(()=>{if(t.resizeDifference||a===r)return;if(v()){x(!0),p(!1);return}const y=a>g,S=a<g;if(t.animation?.ignoreEscapes){t.scrollTop=g;return}S&&(x(!0),p(!1)),y&&x(!1),!t.escapedFromLock&&t.isNearBottom&&p(!0)},1)},[x,p,v,t]),I=i.useCallback(({target:o,deltaY:a})=>{let r=o;for(;!["scroll","auto"].includes(getComputedStyle(r).overflow);){if(!r.parentElement)return;r=r.parentElement}r===f.current&&a<0&&f.current.scrollHeight>f.current.clientHeight&&!t.animation?.ignoreEscapes&&(x(!0),p(!1))},[x,p,t]),f=q(o=>{f.current?.removeEventListener("scroll",C),f.current?.removeEventListener("wheel",I),o?.addEventListener("scroll",C,{passive:!0}),o?.addEventListener("wheel",I,{passive:!0})},[]),j=q(o=>{if(t.resizeObserver?.disconnect(),!o)return;let a;t.resizeObserver=new ResizeObserver(([r])=>{const{height:g}=r.contentRect,y=g-(a??g);if(t.resizeDifference=y,t.scrollTop>t.targetScrollTop&&(t.scrollTop=t.targetScrollTop),u(t.isNearBottom),y>=0){const S=_(d.current,a?d.current.resize:d.current.initial);N({animation:S,wait:!0,preserveScrollPosition:!0,duration:S==="instant"?void 0:ke})}else t.isNearBottom&&(x(!1),p(!0));a=g,requestAnimationFrame(()=>{setTimeout(()=>{t.resizeDifference===y&&(t.resizeDifference=0)},1)})}),t.resizeObserver?.observe(o)},[]);return{contentRef:j,scrollRef:f,scrollToBottom:N,stopScroll:b,isAtBottom:m||h,isNearBottom:h,escapedFromLock:s,state:t}};function q(n,s){const c=i.useCallback(m=>(c.current=m,n(m)),s);return c}const B=new Map;function _(...n){const s={...Ce};let c=!1;for(const l of n){if(l==="instant"){c=!0;continue}typeof l=="object"&&(c=!1,s.damping=l.damping??s.damping,s.stiffness=l.stiffness??s.stiffness,s.mass=l.mass??s.mass)}const m=JSON.stringify(s);return B.has(m)||B.set(m,Object.freeze(s)),c?"instant":B.get(m)}const O=i.createContext(null),Me=typeof window<"u"?i.useLayoutEffect:i.useEffect;function R({instance:n,children:s,resize:c,initial:m,mass:l,damping:h,stiffness:u,targetScrollTop:d,contextRef:v,...p}){const x=i.useRef(null),t=i.useCallback((g,y)=>(r?.targetScrollTop??d)?.(g,y)??g,[d]),N=Ae({mass:l,damping:h,stiffness:u,resize:c,initial:m,targetScrollTop:t}),{scrollRef:b,contentRef:C,scrollToBottom:I,stopScroll:f,isAtBottom:j,escapedFromLock:o,state:a}=n??N,r=i.useMemo(()=>({scrollToBottom:I,stopScroll:f,scrollRef:b,isAtBottom:j,escapedFromLock:o,contentRef:C,state:a,get targetScrollTop(){return x.current},set targetScrollTop(g){x.current=g}}),[I,j,C,b,f,o,a]);return i.useImperativeHandle(v,()=>r,[r]),Me(()=>{b.current&&getComputedStyle(b.current).overflow==="visible"&&(b.current.style.overflow="auto")},[]),e.jsx(O.Provider,{value:r,children:e.jsx("div",{...p,children:typeof s=="function"?s(r):s})})}(function(n){function s({children:c,...m}){const l=K();return e.jsx("div",{ref:l.scrollRef,style:{height:"100%",width:"100%"},children:e.jsx("div",{...m,ref:l.contentRef,children:typeof c=="function"?c(l):c})})}n.Content=s})(R||(R={}));function K(){const n=i.useContext(O);if(!n)throw new Error("use-stick-to-bottom component context must be used within a StickToBottom component");return n}const Ee=({className:n,...s})=>e.jsx(R,{className:w("relative flex-1 overflow-y-auto",n),initial:"smooth",resize:"smooth",role:"log",...s}),Re=({className:n,...s})=>e.jsx(R.Content,{className:w("p-4",n),...s}),Le=()=>{const{isAtBottom:n,scrollToBottom:s}=K(),c=i.useCallback(()=>{s()},[s]);return!n&&e.jsx(k,{className:"absolute bottom-4 left-[50%] translate-x-[-50%] rounded-full",onClick:c,size:"icon",type:"button",variant:"outline",children:e.jsx(me,{className:"size-4"})})},H=({className:n,from:s,...c})=>e.jsx("div",{className:w("group flex items-end gap-2 py-4",s==="user"?"is-user justify-end":"is-assistant flex-row-reverse justify-end w-full",n),...c}),W=({children:n,className:s,...c})=>e.jsx("div",{className:w("flex flex-col gap-2 rounded-lg px-4 py-3 text-sm max-w-[80%]","bg-muted text-foreground","group-[.is-user]:bg-primary group-[.is-user]:text-primary-foreground","group-[.is-user]:max-w-fit group-[.is-user]:min-w-0",s),...c,children:e.jsx("div",{className:"is-user:dark",children:n})}),V=({src:n,name:s,className:c,...m})=>e.jsxs(J,{className:w("size-8",c),...m,children:[e.jsx(Z,{alt:"",className:"mt-0 mb-0",src:n}),e.jsx(ee,{children:s?.slice(0,2)||"ME"})]}),ze=({minHeight:n,maxHeight:s})=>{const c=i.useRef(null),m=i.useCallback(l=>{const h=c.current;if(!h)return;if(l){h.style.height=`${n}px`;return}h.style.height=`${n}px`;const u=Math.max(n,Math.min(h.scrollHeight,s??Number.POSITIVE_INFINITY));h.style.height=`${u}px`},[n,s]);return i.useEffect(()=>{const l=c.current;l&&(l.style.height=`${n}px`)},[n]),i.useEffect(()=>{const l=()=>m();return window.addEventListener("resize",l),()=>window.removeEventListener("resize",l)},[m]),{textareaRef:c,adjustHeight:m}},Be=({className:n,...s})=>e.jsx("form",{className:w("w-full divide-y overflow-hidden rounded-xl border bg-background shadow-sm",n),...s}),_e=({onChange:n,className:s,placeholder:c="What would you like to know?",minHeight:m=48,maxHeight:l=164,...h})=>{const{textareaRef:u,adjustHeight:d}=ze({minHeight:m,maxHeight:l}),v=p=>{if(p.key==="Enter"&&!p.shiftKey){p.preventDefault();const x=p.currentTarget.form;x&&x.requestSubmit()}};return e.jsx(ie,{className:w("w-full resize-none rounded-none border-none p-3 shadow-none outline-none ring-0","bg-transparent dark:bg-transparent","focus-visible:ring-0",s),name:"message",onChange:p=>{d(),n?.(p)},onKeyDown:v,placeholder:c,ref:u,...h})},Pe=({className:n,...s})=>e.jsx("div",{className:w("flex items-center justify-between p-1",n),...s}),Fe=({className:n,...s})=>e.jsx("div",{className:w("flex items-center gap-1","[&_button:first-child]:rounded-bl-xl",n),...s}),$e=({className:n,variant:s="default",size:c="icon",status:m,children:l,...h})=>{let u=e.jsx(ve,{});return m==="submitted"?u=e.jsx(fe,{className:"animate-spin"}):m==="streaming"?u=e.jsx(je,{}):m==="error"&&(u=e.jsx(te,{})),e.jsx(k,{className:w("gap-1.5 rounded-lg rounded-br-xl",n),size:c,type:"submit",variant:s,...h,children:l??u})},qe=n=>e.jsx(ne,{...n}),He=({className:n,...s})=>e.jsx(se,{className:w("border-none bg-transparent font-medium text-muted-foreground shadow-none transition-colors",'hover:bg-accent hover:text-foreground [&[aria-expanded="true"]]:bg-accent [&[aria-expanded="true"]]:text-foreground',n),...s}),We=({className:n,...s})=>e.jsx(re,{className:w(n),...s}),M=({className:n,...s})=>e.jsx(oe,{className:w(n),...s}),Ve=({className:n,...s})=>e.jsx(ae,{className:w(n),...s}),Oe=({initialMessages:n=[],chatTitle:s})=>{const[c,m]=i.useState(n),[l,h]=i.useState(""),[u,d]=i.useState(!1),[v,p]=i.useState("gpt-4"),[x,t]=i.useState(n.length===0),N=i.useRef(null),b=i.useCallback(async a=>{if(a.preventDefault(),!l.trim()||u)return;const r={id:Date.now().toString(),content:l.trim(),from:"user",timestamp:new Date};m(g=>[...g,r]),h(""),d(!0),t(!1),setTimeout(()=>{const g={id:(Date.now()+1).toString(),content:`I received your message: "${r.content}". This is a simulated response. In a real implementation, this would connect to an AI service like OpenAI, Anthropic, or similar.`,from:"assistant",timestamp:new Date};m(y=>[...y,g]),d(!1)},1e3+Math.random()*2e3)},[l,u]),C=i.useCallback(a=>{h(a),t(!1);const r={id:Date.now().toString(),content:a,from:"user",timestamp:new Date};m([r]),d(!0),setTimeout(()=>{const g={id:(Date.now()+1).toString(),content:`I received your message: "${a}". This is a simulated response. In a real implementation, this would connect to an AI service like OpenAI, Anthropic, or similar.`,from:"assistant",timestamp:new Date};m(y=>[...y,g]),d(!1)},1e3+Math.random()*2e3)},[]),I=i.useCallback(a=>{h(a.target.value)},[]),f=()=>u?"streaming":"ready",j=["Legal Case Analysis","Contract Review","Statute Research","Document Drafting"];i.useEffect(()=>{N.current?.focus()},[]);const o=()=>e.jsx("div",{className:"flex h-full items-center justify-center",children:e.jsxs("div",{className:"mx-auto max-w-3xl text-center",children:[e.jsx("div",{className:"mb-8",children:e.jsxs("div",{className:"mb-4 flex items-center justify-center gap-3",children:[e.jsx(ce,{className:"h-8 w-8 text-orange-500"}),e.jsx("h1",{className:"text-4xl font-normal text-foreground",children:"How can I help you today, User?"})]})}),e.jsx("div",{className:"mb-8",children:e.jsx("div",{className:"flex flex-wrap justify-center gap-3",children:j.map((a,r)=>e.jsx("button",{onClick:()=>C(a),className:"rounded-full border border-border bg-background px-4 py-2 text-sm text-muted-foreground transition-colors hover:bg-accent hover:text-foreground",children:a},r))})})]})});return e.jsxs("div",{className:"flex h-full flex-col",children:[x?e.jsx(o,{}):e.jsxs(Ee,{className:"flex-1 min-h-0",children:[e.jsx(Re,{className:"py-8 px-4",children:e.jsxs("div",{className:"mx-auto max-w-3xl space-y-8",children:[c.map(a=>e.jsxs(H,{from:a.from,className:"gap-3",children:[e.jsx(V,{src:a.from==="user"?"https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=32&h=32&fit=crop&crop=face":"https://images.unsplash.com/photo-1581833971358-2c8b550f87b3?w=32&h=32&fit=crop&crop=face",name:a.from==="user"?"User":"Lexa",className:"size-8 mt-1"}),e.jsx(W,{className:"flex-1",children:e.jsx("div",{className:"text-sm leading-relaxed",children:a.content})})]},a.id)),u&&e.jsxs(H,{from:"assistant",className:"gap-3",children:[e.jsx(V,{src:"https://images.unsplash.com/photo-1581833971358-2c8b550f87b3?w=32&h=32&fit=crop&crop=face",name:"Lexa",className:"size-8 mt-1"}),e.jsx(W,{className:"flex-1",children:e.jsx("div",{className:"flex items-center space-x-2 text-sm",children:e.jsx("div",{className:"flex items-center justify-center",children:e.jsx("div",{className:"h-4 w-4 animate-spin rounded-full border-2 border-orange-500 border-t-transparent"})})})})]})]})}),e.jsx(Le,{})]}),e.jsx("div",{className:"border-t bg-background px-4 py-4 pb-8 flex-shrink-0",children:e.jsx("div",{className:"mx-auto max-w-3xl",children:e.jsxs(Be,{onSubmit:b,children:[e.jsx(_e,{ref:N,value:l,onChange:I,placeholder:"Reply to Lexa...",disabled:u,className:"min-h-[48px] resize-none border-0 px-4 py-3 text-sm shadow-none outline-none ring-0 focus-visible:ring-0"}),e.jsxs(Pe,{className:"px-3 py-2",children:[e.jsx(Fe,{children:e.jsxs(qe,{value:v,onValueChange:a=>{p(a);const r=document.createElement("div");r.textContent=`Switched to ${a}`,r.className="fixed top-4 right-4 bg-primary text-primary-foreground px-3 py-2 rounded-md text-sm z-50",document.body.appendChild(r),setTimeout(()=>document.body.removeChild(r),2e3)},children:[e.jsx(He,{className:"h-7 w-auto border-0 bg-transparent px-2 text-xs text-muted-foreground shadow-none",children:e.jsx(Ve,{})}),e.jsxs(We,{children:[e.jsx(M,{value:"gpt-4",children:"GPT-4"}),e.jsx(M,{value:"gpt-3.5-turbo",children:"GPT-3.5 Turbo"}),e.jsx(M,{value:"claude-3",children:"Claude 3"}),e.jsx(M,{value:"gemini-pro",children:"Gemini Pro"})]})]})}),e.jsx($e,{status:f(),disabled:!l.trim()||u,className:"h-7 w-7"})]})]})})})]})},E={1:{id:"1",title:"Legal Case Analysis",messages:[{id:"m1",content:"I need help analyzing a contract dispute case. The plaintiff claims breach of contract but the defendant argues the terms were ambiguous.",from:"user",timestamp:new Date(Date.now()-36e5)},{id:"m2",content:`I can help you analyze this contract dispute. To provide the most accurate analysis, I'll need to examine several key elements:

1. **Contract Terms**: Are the disputed terms clearly defined or do they contain ambiguous language?
2. **Performance History**: Did either party partially perform their obligations?
3. **Communication Records**: Any correspondence showing the parties' understanding of the terms?
4. **Industry Standards**: What are the common practices in this field?

Could you share more details about the specific terms in dispute?`,from:"assistant",timestamp:new Date(Date.now()-354e4)}]},2:{id:"2",title:"Contract Review Help",messages:[{id:"m3",content:"Can you help me review this employment contract? I'm particularly concerned about the non-compete clause and termination provisions.",from:"user",timestamp:new Date(Date.now()-864e5)},{id:"m4",content:`I'd be happy to help review your employment contract. Non-compete clauses and termination provisions are indeed critical areas to examine carefully.

**Non-Compete Clause Review:**
- Geographic scope (should be reasonable)
- Duration (typically 6-24 months)
- Industry/role restrictions
- Consideration provided

**Termination Provisions:**
- Notice requirements
- Severance terms
- Cause vs. no-cause termination
- Benefits continuation

Could you share the specific language of these clauses? I can then provide more targeted guidance on their enforceability and fairness.`,from:"assistant",timestamp:new Date(Date.now()-8634e4)}]},3:{id:"3",title:"Statute Research",messages:[{id:"m5",content:"What are the latest updates on data protection laws? I need to ensure our company's privacy policy is compliant.",from:"user",timestamp:new Date(Date.now()-1728e5)},{id:"m6",content:`Data protection laws have seen significant updates recently. Here are the key areas to focus on:

**Recent Developments:**
- Enhanced consent requirements
- Stricter breach notification timelines
- Expanded individual rights (data portability, erasure)
- Increased penalties for non-compliance

**Compliance Checklist:**
✓ Privacy policy transparency
✓ Consent mechanisms
✓ Data retention policies
✓ Third-party vendor agreements
✓ Employee training programs

Which jurisdiction are you primarily concerned with? I can provide more specific guidance based on local regulations.`,from:"assistant",timestamp:new Date(Date.now()-17274e4)}]},4:{id:"4",title:"Document Drafting",messages:[{id:"m7",content:"Help me draft a non-disclosure agreement for my startup. We're about to enter discussions with potential investors.",from:"user",timestamp:new Date(Date.now()-2592e5)},{id:"m8",content:`I'll help you draft a comprehensive NDA for investor discussions. Here's a structured approach:

**Key Components to Include:**

1. **Definition of Confidential Information**
   - Business plans and financial projections
   - Technical specifications and trade secrets
   - Customer/supplier information
   - Investment terms and valuations

2. **Obligations of Receiving Party**
   - Non-disclosure and non-use provisions
   - Return/destruction of materials
   - Limited permitted disclosures

3. **Term and Termination**
   - Duration (typically 3-5 years for investor NDAs)
   - Survival of obligations

4. **Remedies**
   - Injunctive relief provisions
   - Monetary damages

Would you like me to draft specific clauses, or do you have particular concerns about the investor relationship?`,from:"assistant",timestamp:new Date(Date.now()-25914e4)}]},5:{id:"5",title:"Property Law Query",messages:[{id:"m9",content:"Questions about property transfer regulations. I'm buying a commercial property and want to understand the due diligence process.",from:"user",timestamp:new Date(Date.now()-3456e5)},{id:"m10",content:`Commercial property acquisitions require thorough due diligence. Here's a comprehensive checklist:

**Title & Legal Review:**
✓ Title search and insurance
✓ Survey and boundary verification
✓ Zoning compliance and permitted uses
✓ Environmental assessments (Phase I/II)

**Financial Analysis:**
✓ Operating statements (3+ years)
✓ Rent rolls and lease abstracts
✓ Tax assessments and payments
✓ Utility and maintenance costs

**Physical Inspection:**
✓ Structural and mechanical systems
✓ Code compliance issues
✓ Deferred maintenance items
✓ Capital improvement needs

**Legal Documentation:**
✓ Existing leases and tenant rights
✓ Service contracts and warranties
✓ Permits and licenses

What type of commercial property are you acquiring? I can provide more specific guidance based on the property type.`,from:"assistant",timestamp:new Date(Date.now()-34554e4)}]},6:{id:"6",title:"Corporate Compliance",messages:[{id:"m11",content:"Need guidance on corporate governance compliance for our growing company. We're preparing for Series A funding.",from:"user",timestamp:new Date(Date.now()-432e6)},{id:"m12",content:`Preparing for Series A requires establishing strong governance foundations. Here's what investors typically look for:

**Board Composition & Structure:**
- Independent directors (typically 1-2 for Series A)
- Audit and compensation committees
- Regular board meetings with proper documentation
- Conflict of interest policies

**Compliance Framework:**
- Articles and bylaws review/updates
- Stock incentive plans and equity documentation
- Employee handbook and policies
- IP assignment agreements
- Regulatory compliance (industry-specific)

**Financial Controls:**
- Accounting systems and procedures
- Financial reporting standards
- Internal controls and segregation of duties
- Annual audits or reviews

**Legal Documentation:**
- Corporate resolutions and minutes
- Material contracts review
- Employment agreements standardization
- Privacy policy and terms of service

What industry are you in? Some sectors have specific compliance requirements that should be prioritized.`,from:"assistant",timestamp:new Date(Date.now()-43194e4)}]}},mt=()=>{const[n,s]=i.useState("1"),[c,m]=i.useState(0),l=i.useCallback(()=>{const u=`chat-${Date.now()}`;s(u),m(d=>d+1)},[]),h=i.useCallback(u=>{s(u),m(d=>d+1)},[]);return e.jsxs(e.Fragment,{children:[e.jsx(Te,{onNewChat:l,onSelectChat:h,currentChatId:n}),e.jsxs("div",{className:"flex flex-1 flex-col",children:[e.jsx("div",{className:"border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 flex-shrink-0",children:e.jsxs("div",{className:"flex h-14 items-center justify-between px-6",children:[e.jsx("div",{className:"flex items-center gap-2",children:e.jsx("h1",{className:"text-lg font-semibold",children:E[n]?.title||"New Chat"})}),e.jsx("div",{className:"flex items-center gap-2",children:e.jsx("button",{onClick:()=>{const u=E[n];u&&(navigator.clipboard.writeText(`Shared conversation: ${u.title}

Messages:
${u.messages.map(d=>`${d.from}: ${d.content}`).join(`
`)}`),alert("Chat copied to clipboard!"))},className:"rounded-lg border border-border bg-background px-3 py-1.5 text-sm font-medium hover:bg-accent",children:"Share"})})]})}),e.jsx("div",{className:"flex-1 min-h-0",children:e.jsx(Oe,{initialMessages:E[n]?.messages||[],chatTitle:E[n]?.title||"New Chat"},c)})]})]})};export{mt as AIChatApp};
