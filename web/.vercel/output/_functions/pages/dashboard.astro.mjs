import { e as createComponent, k as renderComponent, l as renderScript, r as renderTemplate, m as maybeRenderHead } from '../chunks/astro/server_DvPbuPO7.mjs';
import 'kleur/colors';
import { jsxs, jsx } from 'react/jsx-runtime';
import { F as FoldersView, R as RecentDrafts } from '../chunks/recent-drafts_CKiR-2_A.mjs';
import { $ as $$DashboardLayout } from '../chunks/DashboardLayout_4uB79mrV.mjs';
export { renderers } from '../renderers.mjs';

function WelcomeBanner() {
  return /* @__PURE__ */ jsxs(
    "div",
    {
      className: "text-white p-8 rounded-lg",
      style: { backgroundColor: "oklch(47.16% 0.073 211.70)" },
      children: [
        /* @__PURE__ */ jsx("h2", { className: "text-2xl font-bold mb-2", children: "Welcome to Lexa.Lawyer" }),
        /* @__PURE__ */ jsx("p", { className: "text-white/90", children: "Lexa redefines legal aid in Pakistan with 24/7 AI support for experts and students. Get started now!" })
      ]
    }
  );
}

const $$Dashboard = createComponent(($$result, $$props, $$slots) => {
  return renderTemplate`${renderComponent($$result, "DashboardLayout", $$DashboardLayout, {}, { "default": ($$result2) => renderTemplate` ${maybeRenderHead()}<div class="p-4 bg-neutral-200 min-h-screen"> <div class="max-w-7xl mx-auto space-y-8"> ${renderComponent($$result2, "WelcomeBanner", WelcomeBanner, {})} ${renderComponent($$result2, "FoldersView", FoldersView, { "folders": [], "URLCreator": ((folder) => `/folder/${folder.id}`), "client:load": true, "client:component-hydration": "load", "client:component-path": "@/components/dashboard/folders-view", "client:component-export": "FoldersView" })} ${renderComponent($$result2, "RecentDrafts", RecentDrafts, { "client:load": true, "client:component-hydration": "load", "client:component-path": "@/components/dashboard/recent-drafts", "client:component-export": "RecentDrafts" })} </div> </div> ` })} ${renderScript($$result, "C:/Users/User/Documents/Software/lexa-remote-v2/web/src/pages/dashboard.astro?astro&type=script&index=0&lang.ts")}`;
}, "C:/Users/User/Documents/Software/lexa-remote-v2/web/src/pages/dashboard.astro", void 0);

const $$file = "C:/Users/User/Documents/Software/lexa-remote-v2/web/src/pages/dashboard.astro";
const $$url = "/dashboard";

const _page = /*#__PURE__*/Object.freeze(/*#__PURE__*/Object.defineProperty({
  __proto__: null,
  default: $$Dashboard,
  file: $$file,
  url: $$url
}, Symbol.toStringTag, { value: 'Module' }));

const page = () => _page;

export { page };
