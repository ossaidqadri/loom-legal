import { e as createComponent, k as renderComponent, o as renderScript, r as renderTemplate, m as maybeRenderHead } from '../chunks/astro/server_IaJ2Mtfa.mjs';
import 'kleur/colors';
import { jsxs, jsx } from 'react/jsx-runtime';
import { F as FoldersView } from '../chunks/folders-view_BJje2oA3.mjs';
import { IconChevronDown, IconDots } from '@tabler/icons-react';
import { B as Button } from '../chunks/button_BsnSGHYh.mjs';
import * as CollapsiblePrimitive from '@radix-ui/react-collapsible';
import { useState } from 'react';
import { formatDistanceToNow } from 'date-fns';
import { $ as $$DashboardLayout, f as folders, a as allFiles } from '../chunks/DashboardLayout_wdPe-rix.mjs';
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

function Collapsible({
  ...props
}) {
  return /* @__PURE__ */ jsx(CollapsiblePrimitive.Root, { "data-slot": "collapsible", ...props });
}
function CollapsibleTrigger({
  ...props
}) {
  return /* @__PURE__ */ jsx(
    CollapsiblePrimitive.CollapsibleTrigger,
    {
      "data-slot": "collapsible-trigger",
      ...props
    }
  );
}
function CollapsibleContent({
  ...props
}) {
  return /* @__PURE__ */ jsx(
    CollapsiblePrimitive.CollapsibleContent,
    {
      "data-slot": "collapsible-content",
      ...props
    }
  );
}

function FilesView({
  showHeadline,
  headlineText,
  files
}) {
  const [isOpen, setIsOpen] = useState(true);
  return /* @__PURE__ */ jsx("section", { className: "mb-8", children: /* @__PURE__ */ jsxs(Collapsible, { open: isOpen, onOpenChange: setIsOpen, children: [
    showHeadline && /* @__PURE__ */ jsx("div", { className: "flex items-center justify-between mb-4", children: /* @__PURE__ */ jsxs("div", { className: "flex-1", children: [
      /* @__PURE__ */ jsxs(CollapsibleTrigger, { className: "flex items-center gap-2 w-full text-left", children: [
        /* @__PURE__ */ jsx("h2", { className: "text-xl font-semibold text-primary", children: headlineText || "Recent Drafts" }),
        /* @__PURE__ */ jsx(
          IconChevronDown,
          {
            className: `w-5 h-5 text-muted-foreground transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`
          }
        )
      ] }),
      /* @__PURE__ */ jsx("p", { className: "text-sm text-muted-foreground mt-1", children: "Your most recently accessed files and folders." })
    ] }) }),
    /* @__PURE__ */ jsx(CollapsibleContent, { className: "space-y-3", children: files.map((file) => /* @__PURE__ */ jsxs(
      "a",
      {
        href: `/file/${file.id}`,
        className: "group flex items-center justify-between gap-4 p-4 bg-card border rounded-lg transition-all duration-200 hover:bg-muted/50 hover:border-border-hover cursor-pointer",
        children: [
          /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-4 min-w-0 flex-grow", children: [
            /* @__PURE__ */ jsx("div", { className: "flex-shrink-0 w-10 h-10 rounded-lg overflow-hidden flex items-center justify-center bg-gray-100", children: file.meta.preview.type === "image" ? /* @__PURE__ */ jsx(
              "img",
              {
                src: file.meta.preview.src,
                alt: file.name,
                className: "object-cover w-full h-full"
              }
            ) : /* @__PURE__ */ jsx(
              "div",
              {
                style: { color: file.meta.preview.color },
                className: "p-2",
                children: /* @__PURE__ */ jsx("span", { className: "text-xl", children: "📄" })
              }
            ) }),
            /* @__PURE__ */ jsxs("div", { className: "flex-1 min-w-0", children: [
              /* @__PURE__ */ jsx("h3", { className: "font-medium text-foreground truncate", children: file.name }),
              /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2 mt-1 text-sm text-muted-foreground", children: [
                /* @__PURE__ */ jsx("span", { children: formatDistanceToNow(new Date(file.timestamp.createdAt), {
                  addSuffix: true
                }) }),
                /* @__PURE__ */ jsx("span", { className: "text-xl font-light leading-none", children: "•" }),
                /* @__PURE__ */ jsx("span", { className: "truncate", children: file.sharing?.isShared ? "Shared" : "Private" })
              ] })
            ] })
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "flex-shrink-0 flex items-center gap-2", children: [
            file.sharing?.isShared && /* @__PURE__ */ jsxs("div", { className: "flex -space-x-2 mr-2", children: [
              file.sharing.sharedWith.slice(0, 3).map((user) => /* @__PURE__ */ jsx(
                "div",
                {
                  className: "w-7 h-7 bg-primary-500 rounded-full border-2 border-background",
                  children: /* @__PURE__ */ jsx("div", { className: "w-full h-full bg-gray-300 rounded-full flex items-center justify-center text-xs text-foreground", children: user.id.charAt(0).toUpperCase() })
                },
                user.id
              )),
              file.sharing.sharedWith.length > 3 && /* @__PURE__ */ jsxs("div", { className: "w-7 h-7 rounded-full bg-muted flex items-center justify-center text-xs text-muted-foreground border-2 border-background", children: [
                "+",
                file.sharing.sharedWith.length - 3
              ] })
            ] }),
            /* @__PURE__ */ jsx(
              Button,
              {
                variant: "ghost",
                size: "sm",
                className: "p-2 h-auto text-muted-foreground group-hover:text-foreground",
                children: /* @__PURE__ */ jsx(IconDots, { className: "w-5 h-5" })
              }
            )
          ] })
        ]
      },
      file.id
    )) })
  ] }) });
}

const $$Dashboard = createComponent(($$result, $$props, $$slots) => {
  return renderTemplate`${renderComponent($$result, "DashboardLayout", $$DashboardLayout, {}, { "default": ($$result2) => renderTemplate` ${maybeRenderHead()}<div class="p-4 bg-neutral-200 min-h-screen"> <div class="mx-auto space-y-8"> ${renderComponent($$result2, "WelcomeBanner", WelcomeBanner, {})} ${renderComponent($$result2, "FoldersView", FoldersView, { "folders": folders, "showHeadline": true, "headlineText": "Folders", "client:load": true, "client:component-hydration": "load", "client:component-path": "@/components/dashboard/folders-view", "client:component-export": "FoldersView" })} ${renderComponent($$result2, "FilesView", FilesView, { "files": allFiles, "showHeadline": true, "headlineText": "Recent Files", "client:load": true, "client:component-hydration": "load", "client:component-path": "@/components/dashboard/files-view", "client:component-export": "FilesView" })} <!-- <DocumentsTable data={[]} client:load/> --> </div> </div> ` })} ${renderScript($$result, "D:/work/lexa-history-reset/web/src/pages/dashboard.astro?astro&type=script&index=0&lang.ts")}`;
}, "D:/work/lexa-history-reset/web/src/pages/dashboard.astro", void 0);

const $$file = "D:/work/lexa-history-reset/web/src/pages/dashboard.astro";
const $$url = "/dashboard";

const _page = /*#__PURE__*/Object.freeze(/*#__PURE__*/Object.defineProperty({
  __proto__: null,
  default: $$Dashboard,
  file: $$file,
  url: $$url
}, Symbol.toStringTag, { value: 'Module' }));

const page = () => _page;

export { page };
