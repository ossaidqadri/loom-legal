import { e as createComponent, f as createAstro, k as renderComponent, o as renderScript, r as renderTemplate, m as maybeRenderHead } from '../../chunks/astro/server_IaJ2Mtfa.mjs';
import 'kleur/colors';
import { jsx, jsxs } from 'react/jsx-runtime';
import { useState, useEffect } from 'react';
import { IconFile, IconArrowLeft, IconFolder, IconCalendar, IconUsers, IconEye, IconDownload, IconShare, IconEdit, IconTrash, IconTag } from '@tabler/icons-react';
import { B as Button } from '../../chunks/button_BsnSGHYh.mjs';
import { a as allFiles, B as Badge, $ as $$DashboardLayout } from '../../chunks/DashboardLayout_wdPe-rix.mjs';
import { C as Card, a as CardHeader, b as CardTitle, c as CardContent } from '../../chunks/card_DTxcAeZE.mjs';
import { g as getFilePermissions, f as formatFileSize, a as getUserDisplayName, b as getPermissionSummary, c as getAccessLevelDisplay } from '../../chunks/permissions_Dy0-TkFi.mjs';
import { formatDistanceToNow } from 'date-fns';
export { renderers } from '../../renderers.mjs';

function FileDetailView({ fileId }) {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  useEffect(() => {
    const foundFile = allFiles.find((f) => f.id === fileId);
    if (foundFile) {
      setFile(foundFile);
      setError(null);
    } else {
      setError("File not found");
    }
    setLoading(false);
  }, [fileId]);
  if (loading) {
    return /* @__PURE__ */ jsx("div", { className: "flex items-center justify-center min-h-96", children: /* @__PURE__ */ jsxs("div", { className: "text-center", children: [
      /* @__PURE__ */ jsx("div", { className: "animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto" }),
      /* @__PURE__ */ jsx("p", { className: "mt-2 text-muted-foreground", children: "Loading file..." })
    ] }) });
  }
  if (error || !file) {
    return /* @__PURE__ */ jsx("div", { className: "flex items-center justify-center min-h-96", children: /* @__PURE__ */ jsxs("div", { className: "text-center", children: [
      /* @__PURE__ */ jsx(IconFile, { className: "h-12 w-12 text-muted-foreground mx-auto mb-4" }),
      /* @__PURE__ */ jsx("h3", { className: "text-lg font-semibold mb-2", children: "File not found" }),
      /* @__PURE__ */ jsx("p", { className: "text-muted-foreground mb-4", children: error || "The requested file could not be found." }),
      /* @__PURE__ */ jsx(Button, { asChild: true, children: /* @__PURE__ */ jsxs("a", { href: "/dashboard", children: [
        /* @__PURE__ */ jsx(IconArrowLeft, { className: "h-4 w-4 mr-2" }),
        "Back to Dashboard"
      ] }) })
    ] }) });
  }
  const filePermissions = getFilePermissions(file);
  const canRead = filePermissions.canRead;
  const canWrite = filePermissions.canWrite;
  const canDelete = filePermissions.canDelete;
  return /* @__PURE__ */ jsxs("div", { className: "space-y-6", children: [
    /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2 text-sm text-muted-foreground", children: [
      /* @__PURE__ */ jsx("a", { href: "/dashboard", className: "hover:text-foreground transition-colors", children: "Dashboard" }),
      /* @__PURE__ */ jsx("span", { children: "/" }),
      /* @__PURE__ */ jsxs("a", { href: `/folder/${file.location}`, className: "hover:text-foreground transition-colors", children: [
        /* @__PURE__ */ jsx(IconFolder, { className: "h-3 w-3 inline mr-1" }),
        "Folder"
      ] }),
      /* @__PURE__ */ jsx("span", { children: "/" }),
      /* @__PURE__ */ jsx("span", { className: "text-foreground font-medium", children: file.name })
    ] }),
    /* @__PURE__ */ jsxs(Card, { children: [
      /* @__PURE__ */ jsx(CardHeader, { children: /* @__PURE__ */ jsxs("div", { className: "flex items-start justify-between", children: [
        /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-4", children: [
          /* @__PURE__ */ jsx("div", { className: "flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden flex items-center justify-center bg-gray-100", children: file.meta.preview.type === "image" ? /* @__PURE__ */ jsx(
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
              children: /* @__PURE__ */ jsx(IconFile, { className: "w-8 h-8" })
            }
          ) }),
          /* @__PURE__ */ jsxs("div", { children: [
            /* @__PURE__ */ jsx(CardTitle, { className: "text-2xl mb-2", children: file.name }),
            /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-4 text-sm text-muted-foreground", children: [
              /* @__PURE__ */ jsx("span", { children: file.size ? formatFileSize(file.size) : "Unknown size" }),
              /* @__PURE__ */ jsxs("span", { className: "flex items-center gap-1", children: [
                /* @__PURE__ */ jsx(IconCalendar, { className: "h-4 w-4" }),
                "Modified ",
                formatDistanceToNow(new Date(file.timestamp.updatedAt), { addSuffix: true })
              ] }),
              /* @__PURE__ */ jsxs("span", { className: "flex items-center gap-1", children: [
                /* @__PURE__ */ jsx(IconUsers, { className: "h-4 w-4" }),
                file.sharing?.isShared ? `Shared with ${file.sharing.sharedWith.length}` : "Private"
              ] })
            ] })
          ] })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2", children: [
          canRead && /* @__PURE__ */ jsx(Button, { asChild: true, children: /* @__PURE__ */ jsxs("a", { href: `/document/${file.id}`, target: "_blank", children: [
            /* @__PURE__ */ jsx(IconEye, { className: "h-4 w-4 mr-2" }),
            "Open"
          ] }) }),
          /* @__PURE__ */ jsxs(Button, { variant: "outline", children: [
            /* @__PURE__ */ jsx(IconDownload, { className: "h-4 w-4 mr-2" }),
            "Download"
          ] }),
          file.sharing?.isShared && /* @__PURE__ */ jsxs(Button, { variant: "outline", children: [
            /* @__PURE__ */ jsx(IconShare, { className: "h-4 w-4 mr-2" }),
            "Share"
          ] }),
          canWrite && /* @__PURE__ */ jsxs(Button, { variant: "outline", children: [
            /* @__PURE__ */ jsx(IconEdit, { className: "h-4 w-4 mr-2" }),
            "Edit"
          ] }),
          canDelete && /* @__PURE__ */ jsxs(Button, { variant: "outline", children: [
            /* @__PURE__ */ jsx(IconTrash, { className: "h-4 w-4 mr-2" }),
            "Delete"
          ] })
        ] })
      ] }) }),
      /* @__PURE__ */ jsxs(CardContent, { children: [
        file.tags.length > 0 && /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2 mb-4", children: [
          /* @__PURE__ */ jsx(IconTag, { className: "h-4 w-4 text-muted-foreground" }),
          /* @__PURE__ */ jsx("div", { className: "flex flex-wrap gap-1", children: file.tags.map((tag) => /* @__PURE__ */ jsx(Badge, { variant: "secondary", className: "text-xs", children: tag }, tag)) })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-1 md:grid-cols-3 gap-4 text-sm", children: [
          /* @__PURE__ */ jsxs("div", { children: [
            /* @__PURE__ */ jsx("span", { className: "text-muted-foreground", children: "Type:" }),
            /* @__PURE__ */ jsx("p", { className: "font-medium", children: file.meta.type.mime }),
            /* @__PURE__ */ jsxs("p", { className: "text-xs text-muted-foreground uppercase", children: [
              file.meta.type.extension,
              " file"
            ] })
          ] }),
          /* @__PURE__ */ jsxs("div", { children: [
            /* @__PURE__ */ jsx("span", { className: "text-muted-foreground", children: "Owner:" }),
            /* @__PURE__ */ jsx("p", { className: "font-medium", children: getUserDisplayName(file.owner) })
          ] }),
          /* @__PURE__ */ jsxs("div", { children: [
            /* @__PURE__ */ jsx("span", { className: "text-muted-foreground", children: "Created:" }),
            /* @__PURE__ */ jsx("p", { className: "font-medium", children: formatDistanceToNow(new Date(file.timestamp.createdAt), { addSuffix: true }) })
          ] })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "mt-4", children: [
          /* @__PURE__ */ jsx("span", { className: "text-sm text-muted-foreground", children: "Your Access:" }),
          /* @__PURE__ */ jsxs("div", { className: "flex gap-2 mt-2", children: [
            /* @__PURE__ */ jsx(Badge, { variant: "outline", className: "text-xs", children: getPermissionSummary(filePermissions) }),
            canRead && /* @__PURE__ */ jsx(Badge, { variant: "outline", className: "text-xs", children: "Read" }),
            canWrite && /* @__PURE__ */ jsx(Badge, { variant: "outline", className: "text-xs", children: "Write" }),
            canDelete && /* @__PURE__ */ jsx(Badge, { variant: "outline", className: "text-xs", children: "Delete" })
          ] })
        ] }),
        file.sharing?.isShared && file.sharing.sharedWith.length > 0 && /* @__PURE__ */ jsxs("div", { className: "mt-4", children: [
          /* @__PURE__ */ jsx("span", { className: "text-sm text-muted-foreground", children: "Shared with:" }),
          /* @__PURE__ */ jsx("div", { className: "flex flex-wrap gap-2 mt-2", children: file.sharing.sharedWith.map((user) => /* @__PURE__ */ jsxs(Badge, { variant: "outline", className: "text-xs", children: [
            getUserDisplayName(user.id),
            " (",
            getAccessLevelDisplay(user.access),
            ")"
          ] }, user.id)) })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ jsxs(Card, { children: [
      /* @__PURE__ */ jsx(CardHeader, { children: /* @__PURE__ */ jsx(CardTitle, { children: "Preview" }) }),
      /* @__PURE__ */ jsx(CardContent, { children: file.meta.preview.type === "image" ? /* @__PURE__ */ jsx("div", { className: "flex items-center justify-center p-8 bg-gray-50 rounded-lg", children: /* @__PURE__ */ jsx(
        "img",
        {
          src: file.meta.preview.src,
          alt: file.name,
          className: "max-w-full max-h-96 object-contain rounded-lg shadow-sm"
        }
      ) }) : /* @__PURE__ */ jsxs("div", { className: "flex flex-col items-center justify-center p-12 bg-gray-50 rounded-lg", children: [
        /* @__PURE__ */ jsx(
          "div",
          {
            style: { color: file.meta.preview.color },
            className: "p-4 mb-4",
            children: /* @__PURE__ */ jsx(IconFile, { className: "w-16 h-16" })
          }
        ),
        /* @__PURE__ */ jsx("p", { className: "text-muted-foreground", children: "Preview not available for this file type" }),
        /* @__PURE__ */ jsxs("p", { className: "text-sm text-muted-foreground mt-1", children: [
          file.meta.type.extension.toUpperCase(),
          " files require specific applications to view"
        ] })
      ] }) })
    ] }),
    /* @__PURE__ */ jsxs(Card, { children: [
      /* @__PURE__ */ jsx(CardHeader, { children: /* @__PURE__ */ jsx(CardTitle, { children: "Actions" }) }),
      /* @__PURE__ */ jsx(CardContent, { children: /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4", children: [
        canRead && /* @__PURE__ */ jsx(Button, { className: "justify-start", variant: "outline", asChild: true, children: /* @__PURE__ */ jsxs("a", { href: `/document/${file.id}`, target: "_blank", children: [
          /* @__PURE__ */ jsx(IconEye, { className: "h-4 w-4 mr-2" }),
          "Open File"
        ] }) }),
        /* @__PURE__ */ jsxs(Button, { className: "justify-start", variant: "outline", children: [
          /* @__PURE__ */ jsx(IconDownload, { className: "h-4 w-4 mr-2" }),
          "Download"
        ] }),
        canWrite && /* @__PURE__ */ jsxs(Button, { className: "justify-start", variant: "outline", children: [
          /* @__PURE__ */ jsx(IconEdit, { className: "h-4 w-4 mr-2" }),
          "Edit Properties"
        ] }),
        /* @__PURE__ */ jsxs(Button, { className: "justify-start", variant: "outline", children: [
          /* @__PURE__ */ jsx(IconShare, { className: "h-4 w-4 mr-2" }),
          "Share File"
        ] })
      ] }) })
    ] })
  ] });
}

const $$Astro = createAstro();
const $$id = createComponent(($$result, $$props, $$slots) => {
  const Astro2 = $$result.createAstro($$Astro, $$props, $$slots);
  Astro2.self = $$id;
  const { id } = Astro2.params;
  if (!id) {
    return Astro2.redirect("/dashboard");
  }
  return renderTemplate`${renderComponent($$result, "DashboardLayout", $$DashboardLayout, {}, { "default": ($$result2) => renderTemplate` ${maybeRenderHead()}<div class="p-4 bg-neutral-200 min-h-screen"> <div class="max-w-7xl mx-auto"> ${renderComponent($$result2, "FileDetailView", FileDetailView, { "fileId": id, "client:load": true, "client:component-hydration": "load", "client:component-path": "@/components/dashboard/file-detail-view", "client:component-export": "FileDetailView" })} </div> </div> ` })} ${renderScript($$result, "D:/work/lexa-history-reset/web/src/pages/file/[id].astro?astro&type=script&index=0&lang.ts")}`;
}, "D:/work/lexa-history-reset/web/src/pages/file/[id].astro", void 0);

const $$file = "D:/work/lexa-history-reset/web/src/pages/file/[id].astro";
const $$url = "/file/[id]";

const _page = /*#__PURE__*/Object.freeze(/*#__PURE__*/Object.defineProperty({
  __proto__: null,
  default: $$id,
  file: $$file,
  url: $$url
}, Symbol.toStringTag, { value: 'Module' }));

const page = () => _page;

export { page };
