import { e as createComponent, k as renderComponent, r as renderTemplate, m as maybeRenderHead } from '../../chunks/astro/server_DvPbuPO7.mjs';
import 'kleur/colors';
import { jsx, jsxs } from 'react/jsx-runtime';
import { c as cn, I as Input, B as Button } from '../../chunks/input_DAWotBc7.mjs';
import 'react';
import * as LabelPrimitive from '@radix-ui/react-label';
import { $ as $$Layout } from '../../chunks/Layout_CtvG-l4m.mjs';
export { renderers } from '../../renderers.mjs';

function Label({
  className,
  ...props
}) {
  return /* @__PURE__ */ jsx(
    LabelPrimitive.Root,
    {
      "data-slot": "label",
      className: cn(
        "flex items-center gap-2 text-sm leading-none font-medium select-none group-data-[disabled=true]:pointer-events-none group-data-[disabled=true]:opacity-50 peer-disabled:cursor-not-allowed peer-disabled:opacity-50",
        className
      ),
      ...props
    }
  );
}

function LoginForm({
  className,
  ...props
}) {
  return /* @__PURE__ */ jsxs("form", { className: cn("flex flex-col gap-6", className), ...props, children: [
    /* @__PURE__ */ jsxs("div", { className: "flex flex-col items-center gap-2 text-center", children: [
      /* @__PURE__ */ jsx("h1", { className: "text-2xl font-bold", children: "Login to your account" }),
      /* @__PURE__ */ jsx("p", { className: "text-muted-foreground text-sm text-balance", children: "Enter your email below to login to your account" })
    ] }),
    /* @__PURE__ */ jsxs("div", { className: "grid gap-6", children: [
      /* @__PURE__ */ jsxs("div", { className: "grid gap-3", children: [
        /* @__PURE__ */ jsx(Label, { htmlFor: "email", children: "Email" }),
        /* @__PURE__ */ jsx(Input, { id: "email", type: "email", placeholder: "m@example.com", required: true })
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "grid gap-3", children: [
        /* @__PURE__ */ jsxs("div", { className: "flex items-center", children: [
          /* @__PURE__ */ jsx(Label, { htmlFor: "password", children: "Password" }),
          /* @__PURE__ */ jsx(
            "a",
            {
              href: "#",
              className: "ml-auto text-sm underline-offset-4 hover:underline",
              children: "Forgot your password?"
            }
          )
        ] }),
        /* @__PURE__ */ jsx(Input, { id: "password", type: "password", required: true })
      ] }),
      /* @__PURE__ */ jsx(Button, { type: "submit", className: "w-full", children: "Login" }),
      /* @__PURE__ */ jsx("div", { className: "after:border-border relative text-center text-sm after:absolute after:inset-0 after:top-1/2 after:z-0 after:flex after:items-center after:border-t", children: /* @__PURE__ */ jsx("span", { className: "bg-background text-muted-foreground relative z-10 px-2", children: "Or continue with" }) }),
      /* @__PURE__ */ jsxs(Button, { variant: "outline", className: "w-full", children: [
        /* @__PURE__ */ jsx("svg", { xmlns: "http://www.w3.org/2000/svg", viewBox: "0 0 24 24", children: /* @__PURE__ */ jsx(
          "path",
          {
            d: "M12 .297c-6.63 0-12 5.373-12 12 0 5.303 3.438 9.8 8.205 11.385.6.113.82-.258.82-.577 0-.285-.01-1.04-.015-2.04-3.338.724-4.042-1.61-4.042-1.61C4.422 18.07 3.633 17.7 3.633 17.7c-1.087-.744.084-.729.084-.729 1.205.084 1.838 1.236 1.838 1.236 1.07 1.835 2.809 1.305 3.495.998.108-.776.417-1.305.76-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.465-2.38 1.235-3.22-.135-.303-.54-1.523.105-3.176 0 0 1.005-.322 3.3 1.23.96-.267 1.98-.399 3-.405 1.02.006 2.04.138 3 .405 2.28-1.552 3.285-1.23 3.285-1.23.645 1.653.24 2.873.12 3.176.765.84 1.23 1.91 1.23 3.22 0 4.61-2.805 5.625-5.475 5.92.42.36.81 1.096.81 2.22 0 1.606-.015 2.896-.015 3.286 0 .315.21.69.825.57C20.565 22.092 24 17.592 24 12.297c0-6.627-5.373-12-12-12",
            fill: "currentColor"
          }
        ) }),
        "Login with GitHub"
      ] })
    ] }),
    /* @__PURE__ */ jsxs("div", { className: "text-center text-sm", children: [
      "Don't have an account?",
      " ",
      /* @__PURE__ */ jsx("a", { href: "#", className: "underline underline-offset-4", children: "Sign up" })
    ] })
  ] });
}

const $$Login = createComponent(($$result, $$props, $$slots) => {
  return renderTemplate`${renderComponent($$result, "Layout", $$Layout, {}, { "default": ($$result2) => renderTemplate` ${maybeRenderHead()}<div class="grid min-h-svh lg:grid-cols-2"> <div class="flex flex-col gap-4 p-6 md:p-10"> <div class="flex justify-center gap-2 md:justify-start"> <a href="#" class="flex items-center gap-2 font-medium"> <div class="bg-primary text-primary-foreground flex size-6 items-center justify-center rounded-md"> <!-- <GalleryVerticalEnd class="size-4" /> --> </div>
Acme Inc.
</a> </div> <div class="flex flex-1 items-center justify-center"> <div class="w-full max-w-xs"> ${renderComponent($$result2, "LoginForm", LoginForm, {})} </div> </div> </div> <div class="bg-muted relative hidden lg:block"> <img src="/placeholder.svg" alt="Image" class="absolute inset-0 h-full w-full object-cover dark:brightness-[0.2] dark:grayscale"> </div> </div> ` })}`;
}, "C:/Users/User/Documents/Software/lexa-remote-v2/web/src/pages/auth/login.astro", void 0);

const $$file = "C:/Users/User/Documents/Software/lexa-remote-v2/web/src/pages/auth/login.astro";
const $$url = "/auth/login";

const _page = /*#__PURE__*/Object.freeze(/*#__PURE__*/Object.defineProperty({
  __proto__: null,
  default: $$Login,
  file: $$file,
  url: $$url
}, Symbol.toStringTag, { value: 'Module' }));

const page = () => _page;

export { page };
