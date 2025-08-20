import 'kleur/colors';
import { q as decodeKey } from './chunks/astro/server_DvPbuPO7.mjs';
import 'clsx';
import 'cookie';
import { N as NOOP_MIDDLEWARE_FN } from './chunks/astro-designed-error-pages_I__3wljB.mjs';
import 'es-module-lexer';

function sanitizeParams(params) {
  return Object.fromEntries(
    Object.entries(params).map(([key, value]) => {
      if (typeof value === "string") {
        return [key, value.normalize().replace(/#/g, "%23").replace(/\?/g, "%3F")];
      }
      return [key, value];
    })
  );
}
function getParameter(part, params) {
  if (part.spread) {
    return params[part.content.slice(3)] || "";
  }
  if (part.dynamic) {
    if (!params[part.content]) {
      throw new TypeError(`Missing parameter: ${part.content}`);
    }
    return params[part.content];
  }
  return part.content.normalize().replace(/\?/g, "%3F").replace(/#/g, "%23").replace(/%5B/g, "[").replace(/%5D/g, "]");
}
function getSegment(segment, params) {
  const segmentPath = segment.map((part) => getParameter(part, params)).join("");
  return segmentPath ? "/" + segmentPath : "";
}
function getRouteGenerator(segments, addTrailingSlash) {
  return (params) => {
    const sanitizedParams = sanitizeParams(params);
    let trailing = "";
    if (addTrailingSlash === "always" && segments.length) {
      trailing = "/";
    }
    const path = segments.map((segment) => getSegment(segment, sanitizedParams)).join("") + trailing;
    return path || "/";
  };
}

function deserializeRouteData(rawRouteData) {
  return {
    route: rawRouteData.route,
    type: rawRouteData.type,
    pattern: new RegExp(rawRouteData.pattern),
    params: rawRouteData.params,
    component: rawRouteData.component,
    generate: getRouteGenerator(rawRouteData.segments, rawRouteData._meta.trailingSlash),
    pathname: rawRouteData.pathname || void 0,
    segments: rawRouteData.segments,
    prerender: rawRouteData.prerender,
    redirect: rawRouteData.redirect,
    redirectRoute: rawRouteData.redirectRoute ? deserializeRouteData(rawRouteData.redirectRoute) : void 0,
    fallbackRoutes: rawRouteData.fallbackRoutes.map((fallback) => {
      return deserializeRouteData(fallback);
    }),
    isIndex: rawRouteData.isIndex,
    origin: rawRouteData.origin
  };
}

function deserializeManifest(serializedManifest) {
  const routes = [];
  for (const serializedRoute of serializedManifest.routes) {
    routes.push({
      ...serializedRoute,
      routeData: deserializeRouteData(serializedRoute.routeData)
    });
    const route = serializedRoute;
    route.routeData = deserializeRouteData(serializedRoute.routeData);
  }
  const assets = new Set(serializedManifest.assets);
  const componentMetadata = new Map(serializedManifest.componentMetadata);
  const inlinedScripts = new Map(serializedManifest.inlinedScripts);
  const clientDirectives = new Map(serializedManifest.clientDirectives);
  const serverIslandNameMap = new Map(serializedManifest.serverIslandNameMap);
  const key = decodeKey(serializedManifest.key);
  return {
    // in case user middleware exists, this no-op middleware will be reassigned (see plugin-ssr.ts)
    middleware() {
      return { onRequest: NOOP_MIDDLEWARE_FN };
    },
    ...serializedManifest,
    assets,
    componentMetadata,
    inlinedScripts,
    clientDirectives,
    routes,
    serverIslandNameMap,
    key
  };
}

const manifest = deserializeManifest({"hrefRoot":"file:///C:/Users/User/Documents/Software/lexa-remote-v2/web/","cacheDir":"file:///C:/Users/User/Documents/Software/lexa-remote-v2/web/node_modules/.astro/","outDir":"file:///C:/Users/User/Documents/Software/lexa-remote-v2/web/dist/","srcDir":"file:///C:/Users/User/Documents/Software/lexa-remote-v2/web/src/","publicDir":"file:///C:/Users/User/Documents/Software/lexa-remote-v2/web/public/","buildClientDir":"file:///C:/Users/User/Documents/Software/lexa-remote-v2/web/dist/client/","buildServerDir":"file:///C:/Users/User/Documents/Software/lexa-remote-v2/web/dist/server/","adapterName":"@astrojs/vercel","routes":[{"file":"","links":[],"scripts":[],"styles":[],"routeData":{"type":"page","component":"_server-islands.astro","params":["name"],"segments":[[{"content":"_server-islands","dynamic":false,"spread":false}],[{"content":"name","dynamic":true,"spread":false}]],"pattern":"^\\/_server-islands\\/([^/]+?)\\/?$","prerender":false,"isIndex":false,"fallbackRoutes":[],"route":"/_server-islands/[name]","origin":"internal","_meta":{"trailingSlash":"ignore"}}},{"file":"","links":[],"scripts":[],"styles":[],"routeData":{"type":"endpoint","isIndex":false,"route":"/_image","pattern":"^\\/_image\\/?$","segments":[[{"content":"_image","dynamic":false,"spread":false}]],"params":[],"component":"node_modules/astro/dist/assets/endpoint/generic.js","pathname":"/_image","prerender":false,"fallbackRoutes":[],"origin":"internal","_meta":{"trailingSlash":"ignore"}}},{"file":"","links":[],"scripts":[],"styles":[{"type":"external","src":"/_astro/dashboard.BTpu5taH.css"},{"type":"inline","content":"html,body{margin:0;width:100%;height:100%}\n"}],"routeData":{"route":"/auth/login","isIndex":false,"type":"page","pattern":"^\\/auth\\/login\\/?$","segments":[[{"content":"auth","dynamic":false,"spread":false}],[{"content":"login","dynamic":false,"spread":false}]],"params":[],"component":"src/pages/auth/login.astro","pathname":"/auth/login","prerender":false,"fallbackRoutes":[],"distURL":[],"origin":"project","_meta":{"trailingSlash":"ignore"}}},{"file":"","links":[],"scripts":[],"styles":[],"routeData":{"route":"/auth/onboard","isIndex":false,"type":"page","pattern":"^\\/auth\\/onboard\\/?$","segments":[[{"content":"auth","dynamic":false,"spread":false}],[{"content":"onboard","dynamic":false,"spread":false}]],"params":[],"component":"src/pages/auth/onboard.astro","pathname":"/auth/onboard","prerender":false,"fallbackRoutes":[],"distURL":[],"origin":"project","_meta":{"trailingSlash":"ignore"}}},{"file":"","links":[],"scripts":[],"styles":[{"type":"external","src":"/_astro/dashboard.BTpu5taH.css"},{"type":"inline","content":".astro-route-announcer{position:absolute;left:0;top:0;clip:rect(0 0 0 0);clip-path:inset(50%);overflow:hidden;white-space:nowrap;width:1px;height:1px}html,body{margin:0;padding:0;width:100%;height:100%;overflow:hidden}\n"}],"routeData":{"route":"/dashboard","isIndex":false,"type":"page","pattern":"^\\/dashboard\\/?$","segments":[[{"content":"dashboard","dynamic":false,"spread":false}]],"params":[],"component":"src/pages/dashboard.astro","pathname":"/dashboard","prerender":false,"fallbackRoutes":[],"distURL":[],"origin":"project","_meta":{"trailingSlash":"ignore"}}},{"file":"","links":[],"scripts":[],"styles":[{"type":"external","src":"/_astro/dashboard.BTpu5taH.css"},{"type":"inline","content":".astro-route-announcer{position:absolute;left:0;top:0;clip:rect(0 0 0 0);clip-path:inset(50%);overflow:hidden;white-space:nowrap;width:1px;height:1px}html,body{margin:0;padding:0;width:100%;height:100%;overflow:hidden}\n"}],"routeData":{"route":"/document/[id]","isIndex":false,"type":"page","pattern":"^\\/document\\/([^/]+?)\\/?$","segments":[[{"content":"document","dynamic":false,"spread":false}],[{"content":"id","dynamic":true,"spread":false}]],"params":["id"],"component":"src/pages/document/[id].astro","prerender":false,"fallbackRoutes":[],"distURL":[],"origin":"project","_meta":{"trailingSlash":"ignore"}}},{"file":"","links":[],"scripts":[],"styles":[{"type":"external","src":"/_astro/dashboard.BTpu5taH.css"},{"type":"inline","content":".astro-route-announcer{position:absolute;left:0;top:0;clip:rect(0 0 0 0);clip-path:inset(50%);overflow:hidden;white-space:nowrap;width:1px;height:1px}html,body{margin:0;padding:0;width:100%;height:100%;overflow:hidden}\n"}],"routeData":{"route":"/folder/[id]","isIndex":false,"type":"page","pattern":"^\\/folder\\/([^/]+?)\\/?$","segments":[[{"content":"folder","dynamic":false,"spread":false}],[{"content":"id","dynamic":true,"spread":false}]],"params":["id"],"component":"src/pages/folder/[id].astro","prerender":false,"fallbackRoutes":[],"distURL":[],"origin":"project","_meta":{"trailingSlash":"ignore"}}},{"file":"","links":[],"scripts":[],"styles":[{"type":"external","src":"/_astro/dashboard.BTpu5taH.css"},{"type":"inline","content":".astro-route-announcer{position:absolute;left:0;top:0;clip:rect(0 0 0 0);clip-path:inset(50%);overflow:hidden;white-space:nowrap;width:1px;height:1px}html,body{margin:0;padding:0;width:100%;height:100%;overflow:hidden}\n"}],"routeData":{"route":"/new","isIndex":false,"type":"page","pattern":"^\\/new\\/?$","segments":[[{"content":"new","dynamic":false,"spread":false}]],"params":[],"component":"src/pages/new.astro","pathname":"/new","prerender":false,"fallbackRoutes":[],"distURL":[],"origin":"project","_meta":{"trailingSlash":"ignore"}}},{"file":"","links":[],"scripts":[],"styles":[{"type":"external","src":"/_astro/dashboard.BTpu5taH.css"},{"type":"inline","content":"@keyframes fadeIn{0%{opacity:0;transform:translateY(12px)}to{opacity:1;transform:translateY(0)}}.animate-fade-in[data-astro-cid-j7pv25f6]{animation:fadeIn .8s ease-out forwards}.delay-1[data-astro-cid-j7pv25f6]{animation-delay:.2s}.delay-2[data-astro-cid-j7pv25f6]{animation-delay:.4s}.delay-3[data-astro-cid-j7pv25f6]{animation-delay:.6s}\nhtml,body{margin:0;width:100%;height:100%}\n"}],"routeData":{"route":"/","isIndex":true,"type":"page","pattern":"^\\/$","segments":[],"params":[],"component":"src/pages/index.astro","pathname":"/","prerender":false,"fallbackRoutes":[],"distURL":[],"origin":"project","_meta":{"trailingSlash":"ignore"}}}],"base":"/","trailingSlash":"ignore","compressHTML":true,"componentMetadata":[["C:/Users/User/Documents/Software/lexa-remote-v2/web/src/pages/dashboard.astro",{"propagation":"none","containsHead":true}],["C:/Users/User/Documents/Software/lexa-remote-v2/web/src/pages/document/[id].astro",{"propagation":"none","containsHead":true}],["C:/Users/User/Documents/Software/lexa-remote-v2/web/src/pages/folder/[id].astro",{"propagation":"none","containsHead":true}],["C:/Users/User/Documents/Software/lexa-remote-v2/web/src/pages/new.astro",{"propagation":"none","containsHead":true}],["C:/Users/User/Documents/Software/lexa-remote-v2/web/src/pages/auth/login.astro",{"propagation":"none","containsHead":true}],["C:/Users/User/Documents/Software/lexa-remote-v2/web/src/pages/index.astro",{"propagation":"none","containsHead":true}]],"renderers":[],"clientDirectives":[["idle","(()=>{var l=(n,t)=>{let i=async()=>{await(await n())()},e=typeof t.value==\"object\"?t.value:void 0,s={timeout:e==null?void 0:e.timeout};\"requestIdleCallback\"in window?window.requestIdleCallback(i,s):setTimeout(i,s.timeout||200)};(self.Astro||(self.Astro={})).idle=l;window.dispatchEvent(new Event(\"astro:idle\"));})();"],["load","(()=>{var e=async t=>{await(await t())()};(self.Astro||(self.Astro={})).load=e;window.dispatchEvent(new Event(\"astro:load\"));})();"],["media","(()=>{var n=(a,t)=>{let i=async()=>{await(await a())()};if(t.value){let e=matchMedia(t.value);e.matches?i():e.addEventListener(\"change\",i,{once:!0})}};(self.Astro||(self.Astro={})).media=n;window.dispatchEvent(new Event(\"astro:media\"));})();"],["only","(()=>{var e=async t=>{await(await t())()};(self.Astro||(self.Astro={})).only=e;window.dispatchEvent(new Event(\"astro:only\"));})();"],["visible","(()=>{var a=(s,i,o)=>{let r=async()=>{await(await s())()},t=typeof i.value==\"object\"?i.value:void 0,c={rootMargin:t==null?void 0:t.rootMargin},n=new IntersectionObserver(e=>{for(let l of e)if(l.isIntersecting){n.disconnect(),r();break}},c);for(let e of o.children)n.observe(e)};(self.Astro||(self.Astro={})).visible=a;window.dispatchEvent(new Event(\"astro:visible\"));})();"]],"entryModules":{"\u0000noop-middleware":"_noop-middleware.mjs","\u0000noop-actions":"_noop-actions.mjs","\u0000@astro-page:src/pages/auth/login@_@astro":"pages/auth/login.astro.mjs","\u0000@astro-page:src/pages/auth/onboard@_@astro":"pages/auth/onboard.astro.mjs","\u0000@astro-page:src/pages/dashboard@_@astro":"pages/dashboard.astro.mjs","\u0000@astro-page:src/pages/document/[id]@_@astro":"pages/document/_id_.astro.mjs","\u0000@astro-page:src/pages/folder/[id]@_@astro":"pages/folder/_id_.astro.mjs","\u0000@astro-page:src/pages/new@_@astro":"pages/new.astro.mjs","\u0000@astro-page:src/pages/index@_@astro":"pages/index.astro.mjs","\u0000@astrojs-ssr-virtual-entry":"entry.mjs","\u0000@astro-renderers":"renderers.mjs","\u0000@astro-page:node_modules/astro/dist/assets/endpoint/generic@_@js":"pages/_image.astro.mjs","\u0000@astrojs-ssr-adapter":"_@astrojs-ssr-adapter.mjs","\u0000@astrojs-manifest":"manifest_ByTYrzof.mjs","C:/Users/User/Documents/Software/lexa-remote-v2/web/node_modules/astro/dist/assets/services/sharp.js":"chunks/sharp_C31SP585.mjs","@/components/dashboard/folders-view":"_astro/folders-view.Q9g_Mudn.js","C:/Users/User/Documents/Software/lexa-remote-v2/web/src/pages/dashboard.astro?astro&type=script&index=0&lang.ts":"_astro/dashboard.astro_astro_type_script_index_0_lang.CcD4sasG.js","C:/Users/User/Documents/Software/lexa-remote-v2/web/src/pages/folder/[id].astro?astro&type=script&index=0&lang.ts":"_astro/_id_.astro_astro_type_script_index_0_lang.CcD4sasG.js","C:/Users/User/Documents/Software/lexa-remote-v2/web/src/pages/new.astro?astro&type=script&index=0&lang.ts":"_astro/new.astro_astro_type_script_index_0_lang.RPaAftPp.js","@/components/dashboard/recent-drafts":"_astro/recent-drafts.CvzD3yg_.js","C:/Users/User/Documents/Software/lexa-remote-v2/web/node_modules/astro/components/ClientRouter.astro?astro&type=script&index=0&lang.ts":"_astro/ClientRouter.astro_astro_type_script_index_0_lang.DZnDNxNb.js","@/components/create/app-templates":"_astro/app-templates.B-ek9gtB.js","@astrojs/react/client.js":"_astro/client.B7_wsQ6z.js","@/components/dashboard/Dashboard":"_astro/Dashboard.B06RZ7O5.js","@/components/editor/Editor":"_astro/Editor.BXseinxe.js","@/components/dashboard/app-search":"_astro/app-search.CJ2Xx5io.js","astro:scripts/before-hydration.js":""},"inlinedScripts":[],"assets":["/_astro/dashboard.BTpu5taH.css","/favicon.svg","/logo.svg","/_astro/app-search.CJ2Xx5io.js","/_astro/app-search.Dcl7iU3b.js","/_astro/app-templates.B-ek9gtB.js","/_astro/badge.B3G6x718.js","/_astro/button.ChBEglGF.js","/_astro/client.B7_wsQ6z.js","/_astro/ClientRouter.astro_astro_type_script_index_0_lang.DZnDNxNb.js","/_astro/createLucideIcon.pcZpxUOU.js","/_astro/dashboard.astro_astro_type_script_index_0_lang.CcD4sasG.js","/_astro/Dashboard.B06RZ7O5.js","/_astro/dashboard.BUbQqqai.js","/_astro/Editor.BXseinxe.js","/_astro/folders-view.Q9g_Mudn.js","/_astro/IconFolder.ROBE_dQe.js","/_astro/index.3whys8t3.js","/_astro/index.BSy9ry4M.js","/_astro/index.C4GkAOnt.js","/_astro/index.CAB56vTZ.js","/_astro/index.CWuvib5m.js","/_astro/index.FZkT_7t1.js","/_astro/index.GzzYzsTh.js","/_astro/new.astro_astro_type_script_index_0_lang.RPaAftPp.js","/_astro/quick-access.D3YzPTW0.js","/_astro/recent-drafts.CvzD3yg_.js","/_astro/utils.B-5zzBYv.js","/_astro/_id_.astro_astro_type_script_index_0_lang.CcD4sasG.js"],"buildFormat":"directory","checkOrigin":true,"serverIslandNameMap":[],"key":"Kuaw91f55UBoZWcHUtsj7dqfrVuNF7liCrjMcowtdWA="});
if (manifest.sessionConfig) manifest.sessionConfig.driverModule = null;

export { manifest };
