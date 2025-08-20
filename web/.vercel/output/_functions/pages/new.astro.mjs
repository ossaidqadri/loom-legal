import { e as createComponent, k as renderComponent, r as renderTemplate, m as maybeRenderHead, l as renderScript } from '../chunks/astro/server_DvPbuPO7.mjs';
import 'kleur/colors';
import { jsx, jsxs } from 'react/jsx-runtime';
import 'react';
import { useStore } from '@nanostores/react';
import { atom } from 'nanostores';
import { PlusIcon, FileTextIcon } from 'lucide-react';
import { c as cn } from '../chunks/input_DAWotBc7.mjs';
import { B as Badge, $ as $$DashboardLayout, A as AppSearch } from '../chunks/DashboardLayout_4uB79mrV.mjs';
export { renderers } from '../renderers.mjs';

function Skeleton({ className, ...props }) {
  return /* @__PURE__ */ jsx(
    "div",
    {
      "data-slot": "skeleton",
      className: cn("bg-accent animate-pulse -rounded-md", className),
      ...props
    }
  );
}

atom({
  title: "",
  items: [],
  loaded: false
});
const $DocumentCreatorState = atom({
  loaded: false,
  items: []
});

function Card({ className, ...props }) {
  return /* @__PURE__ */ jsx(
    "div",
    {
      "data-slot": "card",
      className: cn(
        "bg-card text-card-foreground flex flex-col gap-6 -rounded-xl border py-6 -shadow-sm",
        className
      ),
      ...props
    }
  );
}
function CardContent({ className, ...props }) {
  return /* @__PURE__ */ jsx(
    "div",
    {
      "data-slot": "card-content",
      className: cn("px-6", className),
      ...props
    }
  );
}

const TemplateCard = ({
  title,
  description,
  category,
  tags
}) => {
  return /* @__PURE__ */ jsx(
    Card,
    {
      className: "w-full overflow-hidden group cursor-pointer transition-all border-none duration-200 -hover:shadow-md hover:border-accent",
      style: {
        animation: "fade-in 0.25s ease-in-out"
      },
      children: /* @__PURE__ */ jsxs(CardContent, { className: "px-0 py-0", children: [
        /* @__PURE__ */ jsx("div", { className: "aspect-[3/4] group-hover:shadow-xl group-hover:border duration-300 transition-all rounded-md bg-muted mb-3 flex items-center justify-center", children: /* @__PURE__ */ jsx(FileTextIcon, { className: "h-8 w-8 text-muted-foreground" }) }),
        /* @__PURE__ */ jsx("h3", { className: "font-semibold text-sm mb-1 line-clamp-1", children: title }),
        /* @__PURE__ */ jsx("p", { className: "text-xs text-muted-foreground mb-3 line-clamp-2", children: description }),
        /* @__PURE__ */ jsx(
          Badge,
          {
            variant: "secondary",
            className: "mb-3 text-xs px-2 py-1 rounded-full",
            children: category
          }
        )
      ] })
    }
  );
};
function SkeletonCard() {
  return /* @__PURE__ */ jsxs("div", { className: "w-full", children: [
    /* @__PURE__ */ jsx(Skeleton, { className: "aspect-[3/4] rounded-md mb-3" }),
    /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-1 gap-y-4", children: [
      /* @__PURE__ */ jsx(Skeleton, { className: "h-4 w-full rounded-full" }),
      /* @__PURE__ */ jsx(Skeleton, { className: "h-4 w-12 rounded-full" })
    ] })
  ] });
}
function Templates() {
  const $data = useStore($DocumentCreatorState);
  return /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5", children: [
    !$data.loaded && [...new Array(8)].map((_, index) => /* @__PURE__ */ jsx(SkeletonCard, {}, `skeleton-${index}`)),
    $data.loaded && /* @__PURE__ */ jsx(
      Card,
      {
        className: "w-full group cursor-pointer overflow-hidden transition-all border-none duration-200 -hover:shadow-md hover:border-accent",
        style: {
          animation: "fade-in 0.25s ease-in-out"
        },
        children: /* @__PURE__ */ jsxs(CardContent, { className: "px-0 py-0", children: [
          /* @__PURE__ */ jsx("div", { className: "aspect-[3/4] group-hover:shadow-xl group-hover:border duration-300 transition-all rounded-md bg-muted mb-3 flex items-center justify-center", children: /* @__PURE__ */ jsx(PlusIcon, { className: "h-8 w-8 text-muted-foreground" }) }),
          /* @__PURE__ */ jsx("h3", { className: "font-semibold text-sm mb-1 line-clamp-1", children: "Blank" }),
          /* @__PURE__ */ jsx("p", { className: "text-xs text-muted-foreground mb-3 line-clamp-2", children: "Start fresh with a crisp new document" })
        ] })
      }
    ),
    $data.loaded && $data.items.slice(0, 8).map((item) => /* @__PURE__ */ jsx(
      TemplateCard,
      {
        title: item.title,
        description: item.description,
        category: item.category,
        tags: item.tags
      },
      item.id
    ))
  ] });
}

const $$New = createComponent(($$result, $$props, $$slots) => {
  return renderTemplate`${renderComponent($$result, "DashboardLayout", $$DashboardLayout, {}, { "default": ($$result2) => renderTemplate` ${maybeRenderHead()}<div class="pb-4 -border-b"> <div class="px-4-lg:px-6 max-w-2xl mx-auto text-center py-10"> <h1 class="text-4xl font-medium">Create New Document</h1> <br> <p>Manage your documents with Lex Here</p> </div> <div class="px-4 lg:px-6 py-2"> <div class="max-w-2xl mx-auto"> ${renderComponent($$result2, "AppSearch", AppSearch, { "client:load": true, "client:component-hydration": "load", "client:component-path": "@/components/dashboard/app-search", "client:component-export": "AppSearch" })} </div> </div> </div> <div class="px-4 lg:px-6 py-5"> <div class="max-w-2xl w-full py-4 "> <div class="flex w-full flex justify-start gap-x-4"> ${renderComponent($$result2, "Badge", Badge, { "className": "text-md cursor-pointer", "variant": "outline" }, { "default": ($$result3) => renderTemplate`Active` })} ${renderComponent($$result2, "Badge", Badge, { "className": "text-md cursor-pointer" }, { "default": ($$result3) => renderTemplate`Badge` })} ${renderComponent($$result2, "Badge", Badge, { "className": "text-md cursor-pointer", "variant": "outline" }, { "default": ($$result3) => renderTemplate`Active` })} ${renderComponent($$result2, "Badge", Badge, { "className": "text-md cursor-pointer", "variant": "outline" }, { "default": ($$result3) => renderTemplate`Active` })} ${renderComponent($$result2, "Badge", Badge, { "className": "text-md cursor-pointer", "variant": "outline" }, { "default": ($$result3) => renderTemplate`Active` })} ${renderComponent($$result2, "Badge", Badge, { "className": "text-md cursor-pointer", "variant": "outline" }, { "default": ($$result3) => renderTemplate`Active` })} </div> </div> <div> ${renderComponent($$result2, "Templates", Templates, { "client:load": true, "client:component-hydration": "load", "client:component-path": "@/components/create/app-templates", "client:component-export": "Templates" })} </div> </div> ${renderScript($$result2, "C:/Users/User/Documents/Software/lexa-remote-v2/web/src/pages/new.astro?astro&type=script&index=0&lang.ts")} ` })}`;
}, "C:/Users/User/Documents/Software/lexa-remote-v2/web/src/pages/new.astro", void 0);

const $$file = "C:/Users/User/Documents/Software/lexa-remote-v2/web/src/pages/new.astro";
const $$url = "/new";

const _page = /*#__PURE__*/Object.freeze(/*#__PURE__*/Object.defineProperty({
  __proto__: null,
  default: $$New,
  file: $$file,
  url: $$url
}, Symbol.toStringTag, { value: 'Module' }));

const page = () => _page;

export { page };
