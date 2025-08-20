import { jsxs, jsx } from 'react/jsx-runtime';
import { IconFolder, IconChevronDown, IconFile, IconDots } from '@tabler/icons-react';
import { B as Button } from './input_DAWotBc7.mjs';
import { useState, Fragment } from 'react';
import * as CollapsiblePrimitive from '@radix-ui/react-collapsible';

function FoldersView({ showHeadline, headlineText, initialFolderCount, folders, openInNew, URLCreator }) {
  const [showAll, setShowAll] = useState(false);
  if (!initialFolderCount) initialFolderCount = 5;
  const displayedFolders = showAll ? folders : folders.slice(0, initialFolderCount);
  if (!folders.length || !displayedFolders.length) return null;
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between mb-4", children: [
      showHeadline && /* @__PURE__ */ jsx(
        "h2",
        {
          className: "text-xl font-semibold",
          style: { color: "oklch(47.16% 0.073 211.70)" },
          children: headlineText
        }
      ),
      /* @__PURE__ */ jsx(
        Button,
        {
          variant: "outline",
          size: "sm",
          className: "text-sm cusor-pointer font-medium hover:bg-gray-100 rounded-full",
          onClick: () => setShowAll(!showAll),
          children: showAll ? "Show Less ↑" : "View All →"
        }
      )
    ] }),
    /* @__PURE__ */ jsx("div", { className: "grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4", children: displayedFolders.map((folder) => /* @__PURE__ */ jsx("a", { href: URLCreator(folder), target: !!openInNew ? "_blank" : "_self", children: /* @__PURE__ */ jsxs(
      "div",
      {
        className: "flex flex-col items-center p-4 bg-white border rounded-md hover:rounded-xl duration-150 hover:bg-background hover:shadow-md transition-all hover:scale-105 cursor-pointer",
        children: [
          /* @__PURE__ */ jsx("div", { className: `p-3 rounded-lg ${folder.meta.color} mb-3`, children: /* @__PURE__ */ jsx(IconFolder, { className: "w-6 h-6" }) }),
          /* @__PURE__ */ jsx("span", { className: "text-sm font-medium text-center", children: folder.name }),
          /* @__PURE__ */ jsxs("span", { className: "text-sm text-neutral-800 text-center", children: [
            folder.meta.fileCount,
            " Files · ",
            folder.category
          ] })
        ]
      }
    ) }, folder.id)) })
  ] });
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

const drafts = [
  {
    id: 1,
    title: "DRAFT OF THE PERSONAL DATA PROTECTION BILL, 2023",
    date: "18 Feb 2025",
    category: "Data Protection",
    type: "file"
  },
  {
    id: 2,
    title: "Project name",
    date: "18 Feb 2025",
    category: "Folder",
    type: "folder"
  },
  {
    id: 3,
    title: "Project name",
    date: "18 Feb 2025",
    category: "Folder",
    type: "folder"
  }
];
function RecentDrafts() {
  const [isOpen, setIsOpen] = useState(true);
  return /* @__PURE__ */ jsx("section", { className: "mb-8", children: /* @__PURE__ */ jsxs(Collapsible, { open: isOpen, onOpenChange: setIsOpen, children: [
    /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between mb-4", children: [
      /* @__PURE__ */ jsxs("div", { className: "flex-1", children: [
        /* @__PURE__ */ jsxs(CollapsibleTrigger, { className: "flex items-center gap-2 w-full text-left", children: [
          /* @__PURE__ */ jsx(
            "h2",
            {
              className: "text-xl font-semibold",
              style: { color: "oklch(47.16% 0.073 211.70)" },
              children: "Recent Drafts"
            }
          ),
          /* @__PURE__ */ jsx(
            IconChevronDown,
            {
              className: `w-5 h-5 text-gray-500 transition-transform duration-200 ${isOpen ? "transform rotate-180" : ""}`
            }
          )
        ] }),
        /* @__PURE__ */ jsx("p", { className: "text-sm text-gray-600 mt-1", children: "Lexa redefines legal aid in Pakistan with 24/7 AI support for experts and students. Get started now!" })
      ] }),
      /* @__PURE__ */ jsx(
        Button,
        {
          className: "px-4 cursor-pointer rounded-full",
          style: {
            backgroundColor: "oklch(47.16% 0.073 211.70)",
            color: "white"
          },
          children: "Create New"
        }
      )
    ] }),
    /* @__PURE__ */ jsx(CollapsibleContent, { className: "space-y-3", children: drafts.map((draft) => /* @__PURE__ */ jsxs(
      "div",
      {
        className: "flex items-center hover:scale-101 cursor-pointer gap-4 p-4 bg-white border rounded-md hover:rounded-xl hover:shadow-sm transition-all duration-150",
        children: [
          /* @__PURE__ */ jsx("div", { className: "flex-shrink-0", children: draft.type === "file" ? /* @__PURE__ */ jsx("div", { className: "p-2 bg-gray-100 rounded-lg", children: /* @__PURE__ */ jsx(IconFile, { className: "w-5 h-5 text-gray-600" }) }) : /* @__PURE__ */ jsx("div", { className: "p-2 bg-gray-100 rounded-lg", children: /* @__PURE__ */ jsx(IconFolder, { className: "w-5 h-5 text-gray-600" }) }) }),
          /* @__PURE__ */ jsxs("div", { className: "flex-1 min-w-0", children: [
            /* @__PURE__ */ jsx("h3", { className: "font-medium text-gray-900 truncate", children: draft.title }),
            /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2 mt-1 text-sm text-gray-500", children: [
              /* @__PURE__ */ jsx("span", { children: draft.date }),
              /* @__PURE__ */ jsx("span", { children: "•" }),
              /* @__PURE__ */ jsx("span", { children: draft.category })
            ] })
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2", children: [
            /* @__PURE__ */ jsxs("div", { className: "flex gap-1", children: [
              /* @__PURE__ */ jsx("div", { className: "w-6 h-6 bg-gray-300 rounded-full" }),
              /* @__PURE__ */ jsx("div", { className: "w-6 h-6 bg-gray-300 rounded-full" }),
              /* @__PURE__ */ jsx("div", { className: "w-6 h-6 bg-gray-300 rounded-full" }),
              /* @__PURE__ */ jsx("div", { className: "w-6 h-6 bg-gray-300 rounded-full" })
            ] }),
            /* @__PURE__ */ jsx(Button, { variant: "ghost", size: "sm", className: "p-1 rounded-full", children: /* @__PURE__ */ jsx(IconDots, { className: "w-4 h-4" }) })
          ] })
        ]
      },
      draft.id
    )) })
  ] }) });
}

export { FoldersView as F, RecentDrafts as R };
