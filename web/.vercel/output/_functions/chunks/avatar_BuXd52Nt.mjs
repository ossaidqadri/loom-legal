import { e as createComponent, f as createAstro, h as addAttribute, o as renderScript, r as renderTemplate, p as defineScriptVars } from './astro/server_IaJ2Mtfa.mjs';
import 'kleur/colors';
import 'clsx';
/* empty css                      */
import { jsxs, jsx } from 'react/jsx-runtime';
import 'react';
import * as ScrollAreaPrimitive from '@radix-ui/react-scroll-area';
import { c as cn } from './button_BsnSGHYh.mjs';
import * as DropdownMenuPrimitive from '@radix-ui/react-dropdown-menu';
import * as AvatarPrimitive from '@radix-ui/react-avatar';

const $$Astro = createAstro();
const $$ClientRouter = createComponent(($$result, $$props, $$slots) => {
  const Astro2 = $$result.createAstro($$Astro, $$props, $$slots);
  Astro2.self = $$ClientRouter;
  const { fallback = "animate" } = Astro2.props;
  return renderTemplate`<meta name="astro-view-transitions-enabled" content="true"><meta name="astro-view-transitions-fallback"${addAttribute(fallback, "content")}>${renderScript($$result, "D:/work/lexa-history-reset/web/node_modules/astro/components/ClientRouter.astro?astro&type=script&index=0&lang.ts")}`;
}, "D:/work/lexa-history-reset/web/node_modules/astro/components/ClientRouter.astro", void 0);

var __freeze = Object.freeze;
var __defProp = Object.defineProperty;
var __template = (cooked, raw) => __freeze(__defProp(cooked, "raw", { value: __freeze(raw || cooked.slice()) }));
var _b;
const $$Re = createComponent(($$result, $$props, $$slots) => {
  const isDev = undefined                           ;
  return renderTemplate(_b || (_b = __template(["<!-- Always expose the control function --><script>(function(){", '\n    window.__enableLexDebug = function (enabled) {\n        if (enabled) {\n            localStorage.setItem("LEX_DEBUG", "true");\n            // Inject script if not already present\n            if (!document.getElementById("consolerescript")) {\n                const script = document.createElement("script");\n                script.src = "//console.re/connector.js";\n                script.id = "consolerescript";\n                script.setAttribute("data-channel", "lexa-web-0x01");\n                document.head.appendChild(script);\n            }\n        } else {\n            localStorage.removeItem("LEX_DEBUG");\n            const script = document.getElementById("consolerescript");\n            if (script) script.remove();\n        }\n        console.log(`LEX Debug mode ${enabled ? "enabled" : "disabled"}.`);\n    };\n\n    // On page load, check if we should enable debug mode\n    (function () {\n        if (IS_DEV || localStorage.getItem("LEX_DEBUG") === "true") {\n            if (!document.getElementById("consolerescript")) {\n                const script = document.createElement("script");\n                script.src = "//console.re/connector.js";\n                script.id = "consolerescript";\n                script.setAttribute("data-channel", RE_CHANNEL);\n                document.head.appendChild(script);\n            }\n        }\n    })();\n})();</script> <!-- Also include in dev during SSR for faster loading -->', ""], ["<!-- Always expose the control function --><script>(function(){", '\n    window.__enableLexDebug = function (enabled) {\n        if (enabled) {\n            localStorage.setItem("LEX_DEBUG", "true");\n            // Inject script if not already present\n            if (!document.getElementById("consolerescript")) {\n                const script = document.createElement("script");\n                script.src = "//console.re/connector.js";\n                script.id = "consolerescript";\n                script.setAttribute("data-channel", "lexa-web-0x01");\n                document.head.appendChild(script);\n            }\n        } else {\n            localStorage.removeItem("LEX_DEBUG");\n            const script = document.getElementById("consolerescript");\n            if (script) script.remove();\n        }\n        console.log(\\`LEX Debug mode \\${enabled ? "enabled" : "disabled"}.\\`);\n    };\n\n    // On page load, check if we should enable debug mode\n    (function () {\n        if (IS_DEV || localStorage.getItem("LEX_DEBUG") === "true") {\n            if (!document.getElementById("consolerescript")) {\n                const script = document.createElement("script");\n                script.src = "//console.re/connector.js";\n                script.id = "consolerescript";\n                script.setAttribute("data-channel", RE_CHANNEL);\n                document.head.appendChild(script);\n            }\n        }\n    })();\n})();</script> <!-- Also include in dev during SSR for faster loading -->', ""])), defineScriptVars({ IS_DEV: isDev, RE_CHANNEL: undefined                           }), isDev);
}, "D:/work/lexa-history-reset/web/src/debugging/re.astro", void 0);

function ScrollArea({
  className,
  children,
  ...props
}) {
  return /* @__PURE__ */ jsxs(
    ScrollAreaPrimitive.Root,
    {
      "data-slot": "scroll-area",
      className: cn("relative", className),
      ...props,
      children: [
        /* @__PURE__ */ jsx(
          ScrollAreaPrimitive.Viewport,
          {
            "data-slot": "scroll-area-viewport",
            className: "focus-visible:ring-ring/50 size-full rounded-[inherit] transition-[color,box-shadow] outline-none focus-visible:ring-[3px] focus-visible:outline-1",
            children
          }
        ),
        /* @__PURE__ */ jsx(ScrollBar, {}),
        /* @__PURE__ */ jsx(ScrollAreaPrimitive.Corner, {})
      ]
    }
  );
}
function ScrollBar({
  className,
  orientation = "vertical",
  ...props
}) {
  return /* @__PURE__ */ jsx(
    ScrollAreaPrimitive.ScrollAreaScrollbar,
    {
      "data-slot": "scroll-area-scrollbar",
      orientation,
      className: cn(
        "flex touch-none p-px transition-colors select-none",
        orientation === "vertical" && "h-full w-2.5 border-l border-l-transparent",
        orientation === "horizontal" && "h-2.5 flex-col border-t border-t-transparent",
        className
      ),
      ...props,
      children: /* @__PURE__ */ jsx(
        ScrollAreaPrimitive.ScrollAreaThumb,
        {
          "data-slot": "scroll-area-thumb",
          className: "bg-border relative flex-1 rounded-full"
        }
      )
    }
  );
}

function DropdownMenu({
  ...props
}) {
  return /* @__PURE__ */ jsx(DropdownMenuPrimitive.Root, { "data-slot": "dropdown-menu", ...props });
}
function DropdownMenuTrigger({
  ...props
}) {
  return /* @__PURE__ */ jsx(
    DropdownMenuPrimitive.Trigger,
    {
      "data-slot": "dropdown-menu-trigger",
      ...props
    }
  );
}
function DropdownMenuContent({
  className,
  sideOffset = 4,
  ...props
}) {
  return /* @__PURE__ */ jsx(DropdownMenuPrimitive.Portal, { children: /* @__PURE__ */ jsx(
    DropdownMenuPrimitive.Content,
    {
      "data-slot": "dropdown-menu-content",
      sideOffset,
      className: cn(
        "bg-popover text-popover-foreground data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 z-50 max-h-(--radix-dropdown-menu-content-available-height) min-w-[8rem] origin-(--radix-dropdown-menu-content-transform-origin) overflow-x-hidden overflow-y-auto rounded-md border p-1 shadow-md",
        className
      ),
      ...props
    }
  ) });
}
function DropdownMenuGroup({
  ...props
}) {
  return /* @__PURE__ */ jsx(DropdownMenuPrimitive.Group, { "data-slot": "dropdown-menu-group", ...props });
}
function DropdownMenuItem({
  className,
  inset,
  variant = "default",
  ...props
}) {
  return /* @__PURE__ */ jsx(
    DropdownMenuPrimitive.Item,
    {
      "data-slot": "dropdown-menu-item",
      "data-inset": inset,
      "data-variant": variant,
      className: cn(
        "focus:bg-accent focus:text-accent-foreground data-[variant=destructive]:text-destructive data-[variant=destructive]:focus:bg-destructive/10 dark:data-[variant=destructive]:focus:bg-destructive/20 data-[variant=destructive]:focus:text-destructive data-[variant=destructive]:*:[svg]:!text-destructive [&_svg:not([class*='text-'])]:text-muted-foreground relative flex cursor-default items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-hidden select-none data-[disabled]:pointer-events-none data-[disabled]:opacity-50 data-[inset]:pl-8 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className
      ),
      ...props
    }
  );
}
function DropdownMenuLabel({
  className,
  inset,
  ...props
}) {
  return /* @__PURE__ */ jsx(
    DropdownMenuPrimitive.Label,
    {
      "data-slot": "dropdown-menu-label",
      "data-inset": inset,
      className: cn(
        "px-2 py-1.5 text-sm font-medium data-[inset]:pl-8",
        className
      ),
      ...props
    }
  );
}
function DropdownMenuSeparator({
  className,
  ...props
}) {
  return /* @__PURE__ */ jsx(
    DropdownMenuPrimitive.Separator,
    {
      "data-slot": "dropdown-menu-separator",
      className: cn("bg-border -mx-1 my-1 h-px", className),
      ...props
    }
  );
}

function Avatar({
  className,
  ...props
}) {
  return /* @__PURE__ */ jsx(
    AvatarPrimitive.Root,
    {
      "data-slot": "avatar",
      className: cn(
        "relative flex size-8 shrink-0 overflow-hidden rounded-full",
        className
      ),
      ...props
    }
  );
}
function AvatarImage({
  className,
  ...props
}) {
  return /* @__PURE__ */ jsx(
    AvatarPrimitive.Image,
    {
      "data-slot": "avatar-image",
      className: cn("aspect-square size-full", className),
      ...props
    }
  );
}
function AvatarFallback({
  className,
  ...props
}) {
  return /* @__PURE__ */ jsx(
    AvatarPrimitive.Fallback,
    {
      "data-slot": "avatar-fallback",
      className: cn(
        "bg-muted flex size-full items-center justify-center rounded-full",
        className
      ),
      ...props
    }
  );
}

export { $$ClientRouter as $, Avatar as A, DropdownMenu as D, ScrollArea as S, $$Re as a, DropdownMenuTrigger as b, DropdownMenuContent as c, DropdownMenuItem as d, AvatarImage as e, AvatarFallback as f, DropdownMenuLabel as g, DropdownMenuSeparator as h, DropdownMenuGroup as i };
