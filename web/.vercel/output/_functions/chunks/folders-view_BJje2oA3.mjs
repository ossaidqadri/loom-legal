import { jsxs, jsx } from 'react/jsx-runtime';
import { IconFolder } from '@tabler/icons-react';
import { B as Button } from './button_BsnSGHYh.mjs';
import { useState } from 'react';

function FoldersView({ showHeadline, headlineText, initialFolderCount, folders, openInNew }) {
  const [showAll, setShowAll] = useState(false);
  if (!initialFolderCount) initialFolderCount = 5;
  const displayedFolders = showAll ? folders : folders.slice(0, initialFolderCount);
  if (!folders.length || !displayedFolders.length) return null;
  return /* @__PURE__ */ jsxs("section", { className: "mb-8", children: [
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
    /* @__PURE__ */ jsx("div", { className: "grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4", children: displayedFolders.map((folder) => /* @__PURE__ */ jsx("a", { href: `/folder/${folder.id}`, target: !!openInNew ? "_blank" : "_self", children: /* @__PURE__ */ jsxs(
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

export { FoldersView as F };
