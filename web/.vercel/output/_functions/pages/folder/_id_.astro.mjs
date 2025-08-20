import { e as createComponent, f as createAstro, k as renderComponent, o as renderScript, r as renderTemplate, m as maybeRenderHead } from '../../chunks/astro/server_IaJ2Mtfa.mjs';
import 'kleur/colors';
import { jsxs, jsx, Fragment } from 'react/jsx-runtime';
import * as React from 'react';
import { useState, useEffect } from 'react';
import { IconEye, IconDownload, IconEdit, IconShare, IconCopy, IconArrowRight, IconStar, IconInfoCircle, IconTrash, IconAlertTriangle, IconGlobe, IconFolderPlus, IconFilePlus, IconRefresh, IconFolder, IconFile, IconCalendar, IconUsers, IconPlus, IconTag } from '@tabler/icons-react';
import { c as cn, b as buttonVariants, B as Button } from '../../chunks/button_BsnSGHYh.mjs';
import { B as Badge, $ as $$DashboardLayout } from '../../chunks/DashboardLayout_wdPe-rix.mjs';
import { C as Card, c as CardContent, a as CardHeader, b as CardTitle } from '../../chunks/card_DTxcAeZE.mjs';
import 'clsx';
import { F as FoldersView } from '../../chunks/folders-view_BJje2oA3.mjs';
import { formatDistanceToNow } from 'date-fns';
import * as ContextMenuPrimitive from '@radix-ui/react-context-menu';
import { ChevronRight, Check, Circle, XIcon } from 'lucide-react';
import { g as getFilePermissions, d as getFolderPermissions, a as getUserDisplayName, c as getAccessLevelDisplay, f as formatFileSize, e as getFolderData } from '../../chunks/permissions_Dy0-TkFi.mjs';
import { I as Input } from '../../chunks/input_BTpCnDSz.mjs';
import { L as Label } from '../../chunks/label_DOuRnloB.mjs';
import { T as Textarea } from '../../chunks/textarea_BsPy-YRB.mjs';
import { S as Select, a as SelectTrigger, b as SelectValue, c as SelectContent, d as SelectItem } from '../../chunks/select_DyUi-VOl.mjs';
import { A as Avatar, f as AvatarFallback } from '../../chunks/avatar_BuXd52Nt.mjs';
import * as SwitchPrimitives from '@radix-ui/react-switch';
import * as SheetPrimitive from '@radix-ui/react-dialog';
import * as AlertDialogPrimitive from '@radix-ui/react-alert-dialog';
import { S as Skeleton } from '../../chunks/skeleton_DA0SR9GY.mjs';
export { renderers } from '../../renderers.mjs';

const ContextMenu = ContextMenuPrimitive.Root;
const ContextMenuTrigger = ContextMenuPrimitive.Trigger;
const ContextMenuSub = ContextMenuPrimitive.Sub;
const ContextMenuSubTrigger = React.forwardRef(({ className, inset, children, ...props }, ref) => /* @__PURE__ */ jsxs(
  ContextMenuPrimitive.SubTrigger,
  {
    ref,
    className: cn(
      "flex cursor-default select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none focus:bg-accent focus:text-accent-foreground data-[state=open]:bg-accent data-[state=open]:text-accent-foreground",
      inset && "pl-8",
      className
    ),
    ...props,
    children: [
      children,
      /* @__PURE__ */ jsx(ChevronRight, { className: "ml-auto h-4 w-4" })
    ]
  }
));
ContextMenuSubTrigger.displayName = ContextMenuPrimitive.SubTrigger.displayName;
const ContextMenuSubContent = React.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx(
  ContextMenuPrimitive.SubContent,
  {
    ref,
    className: cn(
      "z-50 min-w-[8rem] overflow-hidden rounded-md border bg-popover p-1 text-popover-foreground shadow-lg data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2",
      className
    ),
    ...props
  }
));
ContextMenuSubContent.displayName = ContextMenuPrimitive.SubContent.displayName;
const ContextMenuContent = React.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx(ContextMenuPrimitive.Portal, { children: /* @__PURE__ */ jsx(
  ContextMenuPrimitive.Content,
  {
    ref,
    className: cn(
      "z-50 min-w-[8rem] overflow-hidden rounded-md border bg-popover p-1 text-popover-foreground shadow-md data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2",
      className
    ),
    ...props
  }
) }));
ContextMenuContent.displayName = ContextMenuPrimitive.Content.displayName;
const ContextMenuItem = React.forwardRef(({ className, inset, ...props }, ref) => /* @__PURE__ */ jsx(
  ContextMenuPrimitive.Item,
  {
    ref,
    className: cn(
      "relative flex cursor-default select-none items-center rounded-sm px-2 py-1.5 text-sm outline-none focus:bg-accent focus:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
      inset && "pl-8",
      className
    ),
    ...props
  }
));
ContextMenuItem.displayName = ContextMenuPrimitive.Item.displayName;
const ContextMenuCheckboxItem = React.forwardRef(({ className, children, checked, ...props }, ref) => /* @__PURE__ */ jsxs(
  ContextMenuPrimitive.CheckboxItem,
  {
    ref,
    className: cn(
      "relative flex cursor-default select-none items-center rounded-sm py-1.5 pl-8 pr-2 text-sm outline-none focus:bg-accent focus:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
      className
    ),
    checked,
    ...props,
    children: [
      /* @__PURE__ */ jsx("span", { className: "absolute left-2 flex h-3.5 w-3.5 items-center justify-center", children: /* @__PURE__ */ jsx(ContextMenuPrimitive.ItemIndicator, { children: /* @__PURE__ */ jsx(Check, { className: "h-4 w-4" }) }) }),
      children
    ]
  }
));
ContextMenuCheckboxItem.displayName = ContextMenuPrimitive.CheckboxItem.displayName;
const ContextMenuRadioItem = React.forwardRef(({ className, children, ...props }, ref) => /* @__PURE__ */ jsxs(
  ContextMenuPrimitive.RadioItem,
  {
    ref,
    className: cn(
      "relative flex cursor-default select-none items-center rounded-sm py-1.5 pl-8 pr-2 text-sm outline-none focus:bg-accent focus:text-accent-foreground data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
      className
    ),
    ...props,
    children: [
      /* @__PURE__ */ jsx("span", { className: "absolute left-2 flex h-3.5 w-3.5 items-center justify-center", children: /* @__PURE__ */ jsx(ContextMenuPrimitive.ItemIndicator, { children: /* @__PURE__ */ jsx(Circle, { className: "h-2 w-2 fill-current" }) }) }),
      children
    ]
  }
));
ContextMenuRadioItem.displayName = ContextMenuPrimitive.RadioItem.displayName;
const ContextMenuLabel = React.forwardRef(({ className, inset, ...props }, ref) => /* @__PURE__ */ jsx(
  ContextMenuPrimitive.Label,
  {
    ref,
    className: cn(
      "px-2 py-1.5 text-sm font-semibold text-foreground",
      inset && "pl-8",
      className
    ),
    ...props
  }
));
ContextMenuLabel.displayName = ContextMenuPrimitive.Label.displayName;
const ContextMenuSeparator = React.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx(
  ContextMenuPrimitive.Separator,
  {
    ref,
    className: cn("-mx-1 my-1 h-px bg-border", className),
    ...props
  }
));
ContextMenuSeparator.displayName = ContextMenuPrimitive.Separator.displayName;
const ContextMenuShortcut = ({
  className,
  ...props
}) => {
  return /* @__PURE__ */ jsx(
    "span",
    {
      className: cn(
        "ml-auto text-xs tracking-widest text-muted-foreground",
        className
      ),
      ...props
    }
  );
};
ContextMenuShortcut.displayName = "ContextMenuShortcut";

function FileContextMenu({ file, children, onAction }) {
  const permissions = getFilePermissions(file);
  const handleAction = (action) => {
    onAction?.(action, file);
  };
  return /* @__PURE__ */ jsxs(ContextMenu, { children: [
    /* @__PURE__ */ jsx(ContextMenuTrigger, { children }),
    /* @__PURE__ */ jsxs(ContextMenuContent, { className: "w-64", children: [
      permissions.canRead && /* @__PURE__ */ jsxs(ContextMenuItem, { onClick: () => handleAction("open"), children: [
        /* @__PURE__ */ jsx(IconEye, { className: "w-4 h-4 mr-2" }),
        "Open",
        /* @__PURE__ */ jsx(ContextMenuShortcut, { children: "Enter" })
      ] }),
      /* @__PURE__ */ jsxs(ContextMenuItem, { onClick: () => handleAction("download"), children: [
        /* @__PURE__ */ jsx(IconDownload, { className: "w-4 h-4 mr-2" }),
        "Download",
        /* @__PURE__ */ jsx(ContextMenuShortcut, { children: "⌘D" })
      ] }),
      permissions.canRead && /* @__PURE__ */ jsxs(ContextMenuItem, { onClick: () => handleAction("preview"), children: [
        /* @__PURE__ */ jsx(IconEye, { className: "w-4 h-4 mr-2" }),
        "Quick Preview",
        /* @__PURE__ */ jsx(ContextMenuShortcut, { children: "Space" })
      ] }),
      /* @__PURE__ */ jsx(ContextMenuSeparator, {}),
      permissions.canWrite && /* @__PURE__ */ jsxs(ContextMenuItem, { onClick: () => handleAction("rename"), children: [
        /* @__PURE__ */ jsx(IconEdit, { className: "w-4 h-4 mr-2" }),
        "Rename",
        /* @__PURE__ */ jsx(ContextMenuShortcut, { children: "F2" })
      ] }),
      permissions.canShare && /* @__PURE__ */ jsxs(ContextMenuItem, { onClick: () => handleAction("share"), children: [
        /* @__PURE__ */ jsx(IconShare, { className: "w-4 h-4 mr-2" }),
        "Share",
        /* @__PURE__ */ jsx(ContextMenuShortcut, { children: "⌘⇧S" })
      ] }),
      /* @__PURE__ */ jsxs(ContextMenuItem, { onClick: () => handleAction("copy"), children: [
        /* @__PURE__ */ jsx(IconCopy, { className: "w-4 h-4 mr-2" }),
        "Copy",
        /* @__PURE__ */ jsx(ContextMenuShortcut, { children: "⌘C" })
      ] }),
      permissions.canWrite && /* @__PURE__ */ jsxs(ContextMenuSub, { children: [
        /* @__PURE__ */ jsxs(ContextMenuSubTrigger, { children: [
          /* @__PURE__ */ jsx(IconArrowRight, { className: "w-4 h-4 mr-2" }),
          "Move to"
        ] }),
        /* @__PURE__ */ jsxs(ContextMenuSubContent, { className: "w-48", children: [
          /* @__PURE__ */ jsx(ContextMenuItem, { onClick: () => handleAction("move-to-folder-1"), children: "📁 Project Documents" }),
          /* @__PURE__ */ jsx(ContextMenuItem, { onClick: () => handleAction("move-to-folder-2"), children: "📷 Holiday Photos" }),
          /* @__PURE__ */ jsx(ContextMenuItem, { onClick: () => handleAction("move-to-folder-3"), children: "🎨 Design Assets" }),
          /* @__PURE__ */ jsx(ContextMenuItem, { onClick: () => handleAction("move-to-folder-4"), children: "💰 Financial Records" })
        ] })
      ] }),
      /* @__PURE__ */ jsxs(ContextMenuItem, { onClick: () => handleAction("favorite"), children: [
        /* @__PURE__ */ jsx(IconStar, { className: "w-4 h-4 mr-2" }),
        "Add to Favorites"
      ] }),
      /* @__PURE__ */ jsx(ContextMenuSeparator, {}),
      /* @__PURE__ */ jsxs(ContextMenuItem, { onClick: () => handleAction("properties"), children: [
        /* @__PURE__ */ jsx(IconInfoCircle, { className: "w-4 h-4 mr-2" }),
        "Properties",
        /* @__PURE__ */ jsx(ContextMenuShortcut, { children: "⌘I" })
      ] }),
      permissions.canDelete && /* @__PURE__ */ jsxs(Fragment, { children: [
        /* @__PURE__ */ jsx(ContextMenuSeparator, {}),
        /* @__PURE__ */ jsxs(
          ContextMenuItem,
          {
            onClick: () => handleAction("delete"),
            className: "text-red-600 focus:text-red-600",
            children: [
              /* @__PURE__ */ jsx(IconTrash, { className: "w-4 h-4 mr-2" }),
              "Delete",
              /* @__PURE__ */ jsx(ContextMenuShortcut, { children: "Del" })
            ]
          }
        )
      ] })
    ] })
  ] });
}

const Switch = React.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx(
  SwitchPrimitives.Root,
  {
    className: cn(
      "peer inline-flex h-[24px] w-[44px] shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-50 data-[state=checked]:bg-primary data-[state=unchecked]:bg-input",
      className
    ),
    ...props,
    ref,
    children: /* @__PURE__ */ jsx(
      SwitchPrimitives.Thumb,
      {
        className: cn(
          "pointer-events-none block h-5 w-5 rounded-full bg-background shadow-lg ring-0 transition-transform data-[state=checked]:translate-x-5 data-[state=unchecked]:translate-x-0"
        )
      }
    )
  }
));
Switch.displayName = SwitchPrimitives.Root.displayName;

function Dialog({
  ...props
}) {
  return /* @__PURE__ */ jsx(SheetPrimitive.Root, { "data-slot": "dialog", ...props });
}
function DialogPortal({
  ...props
}) {
  return /* @__PURE__ */ jsx(SheetPrimitive.Portal, { "data-slot": "dialog-portal", ...props });
}
function DialogOverlay({
  className,
  ...props
}) {
  return /* @__PURE__ */ jsx(
    SheetPrimitive.Overlay,
    {
      "data-slot": "dialog-overlay",
      className: cn(
        "data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 fixed inset-0 z-50 bg-black/50",
        className
      ),
      ...props
    }
  );
}
function DialogContent({
  className,
  children,
  showCloseButton = true,
  ...props
}) {
  return /* @__PURE__ */ jsxs(DialogPortal, { "data-slot": "dialog-portal", children: [
    /* @__PURE__ */ jsx(DialogOverlay, {}),
    /* @__PURE__ */ jsxs(
      SheetPrimitive.Content,
      {
        "data-slot": "dialog-content",
        className: cn(
          "bg-background data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 fixed top-[50%] left-[50%] z-50 grid w-full max-w-[calc(100%-2rem)] translate-x-[-50%] translate-y-[-50%] gap-4 rounded-lg border p-6 shadow-lg duration-200 sm:max-w-lg",
          className
        ),
        ...props,
        children: [
          children,
          showCloseButton && /* @__PURE__ */ jsxs(
            SheetPrimitive.Close,
            {
              "data-slot": "dialog-close",
              className: "ring-offset-background focus:ring-ring data-[state=open]:bg-accent data-[state=open]:text-muted-foreground absolute top-4 right-4 rounded-xs opacity-70 transition-opacity hover:opacity-100 focus:ring-2 focus:ring-offset-2 focus:outline-hidden disabled:pointer-events-none [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
              children: [
                /* @__PURE__ */ jsx(XIcon, {}),
                /* @__PURE__ */ jsx("span", { className: "sr-only", children: "Close" })
              ]
            }
          )
        ]
      }
    )
  ] });
}
function DialogHeader({ className, ...props }) {
  return /* @__PURE__ */ jsx(
    "div",
    {
      "data-slot": "dialog-header",
      className: cn("flex flex-col gap-2 text-center sm:text-left", className),
      ...props
    }
  );
}
function DialogFooter({ className, ...props }) {
  return /* @__PURE__ */ jsx(
    "div",
    {
      "data-slot": "dialog-footer",
      className: cn(
        "flex flex-col-reverse gap-2 sm:flex-row sm:justify-end",
        className
      ),
      ...props
    }
  );
}
function DialogTitle({
  className,
  ...props
}) {
  return /* @__PURE__ */ jsx(
    SheetPrimitive.Title,
    {
      "data-slot": "dialog-title",
      className: cn("text-lg leading-none font-semibold", className),
      ...props
    }
  );
}
function DialogDescription({
  className,
  ...props
}) {
  return /* @__PURE__ */ jsx(
    SheetPrimitive.Description,
    {
      "data-slot": "dialog-description",
      className: cn("text-muted-foreground text-sm", className),
      ...props
    }
  );
}

const AlertDialog = AlertDialogPrimitive.Root;
const AlertDialogPortal = AlertDialogPrimitive.Portal;
const AlertDialogOverlay = React.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx(
  AlertDialogPrimitive.Overlay,
  {
    className: cn(
      "fixed inset-0 z-50 bg-background/80 backdrop-blur-sm data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0",
      className
    ),
    ...props,
    ref
  }
));
AlertDialogOverlay.displayName = AlertDialogPrimitive.Overlay.displayName;
const AlertDialogContent = React.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsxs(AlertDialogPortal, { children: [
  /* @__PURE__ */ jsx(AlertDialogOverlay, {}),
  /* @__PURE__ */ jsx(
    AlertDialogPrimitive.Content,
    {
      ref,
      className: cn(
        "fixed left-[50%] top-[50%] z-50 grid w-full max-w-lg translate-x-[-50%] translate-y-[-50%] gap-4 border bg-background p-6 shadow-lg duration-200 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[state=closed]:slide-out-to-left-1/2 data-[state=closed]:slide-out-to-top-[48%] data-[state=open]:slide-in-from-left-1/2 data-[state=open]:slide-in-from-top-[48%] sm:rounded-lg",
        className
      ),
      ...props
    }
  )
] }));
AlertDialogContent.displayName = AlertDialogPrimitive.Content.displayName;
const AlertDialogHeader = ({
  className,
  ...props
}) => /* @__PURE__ */ jsx(
  "div",
  {
    className: cn(
      "flex flex-col space-y-2 text-center sm:text-left",
      className
    ),
    ...props
  }
);
AlertDialogHeader.displayName = "AlertDialogHeader";
const AlertDialogFooter = ({
  className,
  ...props
}) => /* @__PURE__ */ jsx(
  "div",
  {
    className: cn(
      "flex flex-col-reverse sm:flex-row sm:justify-end sm:space-x-2",
      className
    ),
    ...props
  }
);
AlertDialogFooter.displayName = "AlertDialogFooter";
const AlertDialogTitle = React.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx(
  AlertDialogPrimitive.Title,
  {
    ref,
    className: cn("text-lg font-semibold", className),
    ...props
  }
));
AlertDialogTitle.displayName = AlertDialogPrimitive.Title.displayName;
const AlertDialogDescription = React.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx(
  AlertDialogPrimitive.Description,
  {
    ref,
    className: cn("text-sm text-muted-foreground", className),
    ...props
  }
));
AlertDialogDescription.displayName = AlertDialogPrimitive.Description.displayName;
const AlertDialogAction = React.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx(
  AlertDialogPrimitive.Action,
  {
    ref,
    className: cn(buttonVariants(), className),
    ...props
  }
));
AlertDialogAction.displayName = AlertDialogPrimitive.Action.displayName;
const AlertDialogCancel = React.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx(
  AlertDialogPrimitive.Cancel,
  {
    ref,
    className: cn(
      buttonVariants({ variant: "outline" }),
      "mt-2 sm:mt-0",
      className
    ),
    ...props
  }
));
AlertDialogCancel.displayName = AlertDialogPrimitive.Cancel.displayName;

function DeleteDialog({ open, onOpenChange, item, type, onConfirm }) {
  if (!item) return null;
  const itemCount = type === "folder" && "meta" in item ? item.meta.fileCount : 0;
  return /* @__PURE__ */ jsx(AlertDialog, { open, onOpenChange, children: /* @__PURE__ */ jsxs(AlertDialogContent, { children: [
    /* @__PURE__ */ jsx(AlertDialogHeader, { children: /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-3", children: [
      /* @__PURE__ */ jsx("div", { className: "w-10 h-10 rounded-full bg-red-100 flex items-center justify-center", children: /* @__PURE__ */ jsx(IconTrash, { className: "w-5 h-5 text-red-600" }) }),
      /* @__PURE__ */ jsxs("div", { children: [
        /* @__PURE__ */ jsxs(AlertDialogTitle, { children: [
          "Delete ",
          type
        ] }),
        /* @__PURE__ */ jsxs(AlertDialogDescription, { children: [
          'Are you sure you want to delete "',
          item.name,
          '"?'
        ] })
      ] })
    ] }) }),
    /* @__PURE__ */ jsxs("div", { className: "py-4", children: [
      type === "folder" && itemCount > 0 && /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2 p-3 bg-orange-50 rounded-lg", children: [
        /* @__PURE__ */ jsx(IconAlertTriangle, { className: "w-5 h-5 text-orange-600" }),
        /* @__PURE__ */ jsxs("div", { className: "text-sm", children: [
          /* @__PURE__ */ jsxs("p", { className: "font-medium text-orange-800", children: [
            "This folder contains ",
            itemCount,
            " items"
          ] }),
          /* @__PURE__ */ jsx("p", { className: "text-orange-700", children: "All files and subfolders will be permanently deleted." })
        ] })
      ] }),
      /* @__PURE__ */ jsxs("p", { className: "text-sm text-muted-foreground mt-3", children: [
        "This action cannot be undone. The ",
        type,
        " will be permanently removed from your account."
      ] })
    ] }),
    /* @__PURE__ */ jsxs(AlertDialogFooter, { children: [
      /* @__PURE__ */ jsx(AlertDialogCancel, { children: "Cancel" }),
      /* @__PURE__ */ jsxs(
        AlertDialogAction,
        {
          onClick: onConfirm,
          className: "bg-red-600 hover:bg-red-700",
          children: [
            "Delete ",
            type
          ]
        }
      )
    ] })
  ] }) });
}
function ShareDialog({ open, onOpenChange, item, onShare }) {
  const [shareWith, setShareWith] = useState("");
  const [accessLevel, setAccessLevel] = useState("viewer");
  const [isPublic, setIsPublic] = useState(false);
  const [sharedUsers, setSharedUsers] = useState([]);
  if (!item) return null;
  const handleAddUser = () => {
    if (shareWith.trim() && !sharedUsers.includes(shareWith.trim())) {
      setSharedUsers([...sharedUsers, shareWith.trim()]);
      setShareWith("");
    }
  };
  const handleRemoveUser = (user) => {
    setSharedUsers(sharedUsers.filter((u) => u !== user));
  };
  const handleShare = () => {
    onShare(sharedUsers, accessLevel);
    onOpenChange(false);
  };
  return /* @__PURE__ */ jsx(Dialog, { open, onOpenChange, children: /* @__PURE__ */ jsxs(DialogContent, { className: "sm:max-w-md", children: [
    /* @__PURE__ */ jsx(DialogHeader, { children: /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-3", children: [
      /* @__PURE__ */ jsx("div", { className: "w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center", children: /* @__PURE__ */ jsx(IconShare, { className: "w-5 h-5 text-blue-600" }) }),
      /* @__PURE__ */ jsxs("div", { children: [
        /* @__PURE__ */ jsxs(DialogTitle, { children: [
          'Share "',
          item.name,
          '"'
        ] }),
        /* @__PURE__ */ jsxs(DialogDescription, { children: [
          "Give others access to this ",
          "meta" in item ? "folder" : "file"
        ] })
      ] })
    ] }) }),
    /* @__PURE__ */ jsxs("div", { className: "space-y-4", children: [
      /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between p-3 border rounded-lg", children: [
        /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-3", children: [
          /* @__PURE__ */ jsx(IconGlobe, { className: "w-5 h-5 text-muted-foreground" }),
          /* @__PURE__ */ jsxs("div", { children: [
            /* @__PURE__ */ jsx("p", { className: "font-medium", children: "Public access" }),
            /* @__PURE__ */ jsx("p", { className: "text-sm text-muted-foreground", children: "Anyone with the link can view" })
          ] })
        ] }),
        /* @__PURE__ */ jsx(Switch, { checked: isPublic, onCheckedChange: setIsPublic })
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "space-y-2", children: [
        /* @__PURE__ */ jsx(Label, { children: "Share with people" }),
        /* @__PURE__ */ jsxs("div", { className: "flex gap-2", children: [
          /* @__PURE__ */ jsx(
            Input,
            {
              placeholder: "Enter email address",
              value: shareWith,
              onChange: (e) => setShareWith(e.target.value),
              onKeyPress: (e) => e.key === "Enter" && handleAddUser()
            }
          ),
          /* @__PURE__ */ jsxs(Select, { value: accessLevel, onValueChange: setAccessLevel, children: [
            /* @__PURE__ */ jsx(SelectTrigger, { className: "w-32", children: /* @__PURE__ */ jsx(SelectValue, {}) }),
            /* @__PURE__ */ jsxs(SelectContent, { children: [
              /* @__PURE__ */ jsx(SelectItem, { value: "viewer", children: "Viewer" }),
              /* @__PURE__ */ jsx(SelectItem, { value: "editor", children: "Editor" }),
              "meta" in item && /* @__PURE__ */ jsx(SelectItem, { value: "admin", children: "Admin" })
            ] })
          ] }),
          /* @__PURE__ */ jsx(Button, { onClick: handleAddUser, disabled: !shareWith.trim(), children: "Add" })
        ] })
      ] }),
      sharedUsers.length > 0 && /* @__PURE__ */ jsxs("div", { className: "space-y-2", children: [
        /* @__PURE__ */ jsx(Label, { children: "Shared with" }),
        /* @__PURE__ */ jsx("div", { className: "space-y-2 max-h-32 overflow-y-auto", children: sharedUsers.map((user) => /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between p-2 border rounded", children: [
          /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2", children: [
            /* @__PURE__ */ jsx(Avatar, { className: "w-6 h-6", children: /* @__PURE__ */ jsx(AvatarFallback, { className: "text-xs", children: user.charAt(0).toUpperCase() }) }),
            /* @__PURE__ */ jsx("span", { className: "text-sm", children: user })
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2", children: [
            /* @__PURE__ */ jsx(Badge, { variant: "secondary", className: "text-xs", children: accessLevel }),
            /* @__PURE__ */ jsx(
              Button,
              {
                variant: "ghost",
                size: "sm",
                onClick: () => handleRemoveUser(user),
                className: "h-6 w-6 p-0",
                children: "×"
              }
            )
          ] })
        ] }, user)) })
      ] })
    ] }),
    /* @__PURE__ */ jsxs(DialogFooter, { children: [
      /* @__PURE__ */ jsx(Button, { variant: "outline", onClick: () => onOpenChange(false), children: "Cancel" }),
      /* @__PURE__ */ jsx(Button, { onClick: handleShare, children: "Share" })
    ] })
  ] }) });
}
function RenameDialog({ open, onOpenChange, item, onRename }) {
  const [newName, setNewName] = useState(item?.name || "");
  const handleRename = () => {
    if (newName.trim() && newName !== item?.name) {
      onRename(newName.trim());
      onOpenChange(false);
    }
  };
  if (!item) return null;
  return /* @__PURE__ */ jsx(Dialog, { open, onOpenChange, children: /* @__PURE__ */ jsxs(DialogContent, { className: "sm:max-w-md", children: [
    /* @__PURE__ */ jsx(DialogHeader, { children: /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-3", children: [
      /* @__PURE__ */ jsx("div", { className: "w-10 h-10 rounded-full bg-orange-100 flex items-center justify-center", children: /* @__PURE__ */ jsx(IconEdit, { className: "w-5 h-5 text-orange-600" }) }),
      /* @__PURE__ */ jsxs("div", { children: [
        /* @__PURE__ */ jsxs(DialogTitle, { children: [
          "Rename ",
          "meta" in item ? "folder" : "file"
        ] }),
        /* @__PURE__ */ jsxs(DialogDescription, { children: [
          'Enter a new name for "',
          item.name,
          '"'
        ] })
      ] })
    ] }) }),
    /* @__PURE__ */ jsx("div", { className: "space-y-4", children: /* @__PURE__ */ jsxs("div", { className: "space-y-2", children: [
      /* @__PURE__ */ jsx(Label, { children: "New name" }),
      /* @__PURE__ */ jsx(
        Input,
        {
          value: newName,
          onChange: (e) => setNewName(e.target.value),
          onKeyPress: (e) => e.key === "Enter" && handleRename(),
          placeholder: "Enter new name",
          autoFocus: true
        }
      )
    ] }) }),
    /* @__PURE__ */ jsxs(DialogFooter, { children: [
      /* @__PURE__ */ jsx(Button, { variant: "outline", onClick: () => onOpenChange(false), children: "Cancel" }),
      /* @__PURE__ */ jsx(
        Button,
        {
          onClick: handleRename,
          disabled: !newName.trim() || newName === item.name,
          children: "Rename"
        }
      )
    ] })
  ] }) });
}
function CreateDialog({ open, onOpenChange, type, parentFolder, onCreate }) {
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const handleCreate = () => {
    if (name.trim()) {
      onCreate(name.trim(), type);
      onOpenChange(false);
      setName("");
      setDescription("");
    }
  };
  const Icon = type === "folder" ? IconFolderPlus : IconFilePlus;
  return /* @__PURE__ */ jsx(Dialog, { open, onOpenChange, children: /* @__PURE__ */ jsxs(DialogContent, { className: "sm:max-w-md", children: [
    /* @__PURE__ */ jsx(DialogHeader, { children: /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-3", children: [
      /* @__PURE__ */ jsx("div", { className: "w-10 h-10 rounded-full bg-green-100 flex items-center justify-center", children: /* @__PURE__ */ jsx(Icon, { className: "w-5 h-5 text-green-600" }) }),
      /* @__PURE__ */ jsxs("div", { children: [
        /* @__PURE__ */ jsxs(DialogTitle, { children: [
          "Create new ",
          type
        ] }),
        /* @__PURE__ */ jsx(DialogDescription, { children: parentFolder ? `Create a new ${type} in "${parentFolder}"` : `Create a new ${type}` })
      ] })
    ] }) }),
    /* @__PURE__ */ jsxs("div", { className: "space-y-4", children: [
      /* @__PURE__ */ jsxs("div", { className: "space-y-2", children: [
        /* @__PURE__ */ jsxs(Label, { children: [
          type === "folder" ? "Folder" : "File",
          " name"
        ] }),
        /* @__PURE__ */ jsx(
          Input,
          {
            value: name,
            onChange: (e) => setName(e.target.value),
            onKeyPress: (e) => e.key === "Enter" && handleCreate(),
            placeholder: `Enter ${type} name`,
            autoFocus: true
          }
        )
      ] }),
      type === "folder" && /* @__PURE__ */ jsxs("div", { className: "space-y-2", children: [
        /* @__PURE__ */ jsx(Label, { children: "Description (optional)" }),
        /* @__PURE__ */ jsx(
          Textarea,
          {
            value: description,
            onChange: (e) => setDescription(e.target.value),
            placeholder: "Enter folder description",
            rows: 3
          }
        )
      ] })
    ] }),
    /* @__PURE__ */ jsxs(DialogFooter, { children: [
      /* @__PURE__ */ jsx(Button, { variant: "outline", onClick: () => onOpenChange(false), children: "Cancel" }),
      /* @__PURE__ */ jsxs(
        Button,
        {
          onClick: handleCreate,
          disabled: !name.trim(),
          children: [
            "Create ",
            type
          ]
        }
      )
    ] })
  ] }) });
}
function MoveDialog({ open, onOpenChange, item, availableFolders, onMove }) {
  const [selectedFolder, setSelectedFolder] = useState("");
  const handleMove = () => {
    if (selectedFolder) {
      onMove(selectedFolder);
      onOpenChange(false);
    }
  };
  if (!item) return null;
  return /* @__PURE__ */ jsx(Dialog, { open, onOpenChange, children: /* @__PURE__ */ jsxs(DialogContent, { className: "sm:max-w-md", children: [
    /* @__PURE__ */ jsx(DialogHeader, { children: /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-3", children: [
      /* @__PURE__ */ jsx("div", { className: "w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center", children: /* @__PURE__ */ jsx(IconArrowRight, { className: "w-5 h-5 text-purple-600" }) }),
      /* @__PURE__ */ jsxs("div", { children: [
        /* @__PURE__ */ jsxs(DialogTitle, { children: [
          'Move "',
          item.name,
          '"'
        ] }),
        /* @__PURE__ */ jsx(DialogDescription, { children: "Select a destination folder" })
      ] })
    ] }) }),
    /* @__PURE__ */ jsx("div", { className: "space-y-4", children: /* @__PURE__ */ jsxs("div", { className: "space-y-2", children: [
      /* @__PURE__ */ jsx(Label, { children: "Destination folder" }),
      /* @__PURE__ */ jsxs(Select, { value: selectedFolder, onValueChange: setSelectedFolder, children: [
        /* @__PURE__ */ jsx(SelectTrigger, { children: /* @__PURE__ */ jsx(SelectValue, { placeholder: "Select folder" }) }),
        /* @__PURE__ */ jsxs(SelectContent, { children: [
          /* @__PURE__ */ jsx(SelectItem, { value: "root", children: "📁 Root Directory" }),
          availableFolders.map((folder) => /* @__PURE__ */ jsxs(SelectItem, { value: folder.id, children: [
            "📁 ",
            folder.name
          ] }, folder.id))
        ] })
      ] })
    ] }) }),
    /* @__PURE__ */ jsxs(DialogFooter, { children: [
      /* @__PURE__ */ jsx(Button, { variant: "outline", onClick: () => onOpenChange(false), children: "Cancel" }),
      /* @__PURE__ */ jsx(
        Button,
        {
          onClick: handleMove,
          disabled: !selectedFolder,
          children: "Move"
        }
      )
    ] })
  ] }) });
}

function ErrorState({
  title = "Something went wrong",
  description = "We encountered an error while loading this content.",
  onRetry,
  showRetry = true
}) {
  return /* @__PURE__ */ jsx(Card, { children: /* @__PURE__ */ jsxs(CardContent, { className: "flex flex-col items-center justify-center py-12", children: [
    /* @__PURE__ */ jsx("div", { className: "w-12 h-12 rounded-full bg-red-100 flex items-center justify-center mb-4", children: /* @__PURE__ */ jsx(IconAlertTriangle, { className: "h-6 w-6 text-red-600" }) }),
    /* @__PURE__ */ jsx("h3", { className: "text-lg font-semibold mb-2", children: title }),
    /* @__PURE__ */ jsx("p", { className: "text-muted-foreground text-center max-w-md mb-4", children: description }),
    showRetry && onRetry && /* @__PURE__ */ jsxs(Button, { onClick: onRetry, variant: "outline", children: [
      /* @__PURE__ */ jsx(IconRefresh, { className: "h-4 w-4 mr-2" }),
      "Try Again"
    ] })
  ] }) });
}
function EmptyState({ icon: Icon = IconFolder, title, description, action }) {
  return /* @__PURE__ */ jsx(Card, { children: /* @__PURE__ */ jsxs(CardContent, { className: "flex flex-col items-center justify-center py-12", children: [
    /* @__PURE__ */ jsx(Icon, { className: "h-12 w-12 text-muted-foreground mb-4" }),
    /* @__PURE__ */ jsx("h3", { className: "text-lg font-semibold mb-2", children: title }),
    /* @__PURE__ */ jsx("p", { className: "text-muted-foreground text-center max-w-md mb-4", children: description }),
    action && /* @__PURE__ */ jsx(Button, { onClick: action.onClick, children: action.label })
  ] }) });
}
function FileListSkeleton({ count = 3 }) {
  return /* @__PURE__ */ jsx("div", { className: "space-y-3", children: Array.from({ length: count }).map((_, i) => /* @__PURE__ */ jsx(Card, { children: /* @__PURE__ */ jsx(CardContent, { className: "p-4", children: /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-4", children: [
    /* @__PURE__ */ jsx(Skeleton, { className: "w-12 h-12 rounded-lg" }),
    /* @__PURE__ */ jsxs("div", { className: "flex-1 space-y-2", children: [
      /* @__PURE__ */ jsx(Skeleton, { className: "h-4 w-[200px]" }),
      /* @__PURE__ */ jsx(Skeleton, { className: "h-3 w-[300px]" })
    ] }),
    /* @__PURE__ */ jsxs("div", { className: "flex gap-2", children: [
      /* @__PURE__ */ jsx(Skeleton, { className: "h-8 w-8 rounded" }),
      /* @__PURE__ */ jsx(Skeleton, { className: "h-8 w-8 rounded" }),
      /* @__PURE__ */ jsx(Skeleton, { className: "h-8 w-8 rounded" })
    ] })
  ] }) }) }, i)) });
}
function HeaderSkeleton() {
  return /* @__PURE__ */ jsx(Card, { children: /* @__PURE__ */ jsx(CardContent, { className: "p-6", children: /* @__PURE__ */ jsxs("div", { className: "flex items-start justify-between", children: [
    /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-4", children: [
      /* @__PURE__ */ jsx(Skeleton, { className: "w-16 h-16 rounded-lg" }),
      /* @__PURE__ */ jsxs("div", { className: "space-y-2", children: [
        /* @__PURE__ */ jsx(Skeleton, { className: "h-6 w-[200px]" }),
        /* @__PURE__ */ jsx(Skeleton, { className: "h-4 w-[300px]" }),
        /* @__PURE__ */ jsxs("div", { className: "flex gap-4", children: [
          /* @__PURE__ */ jsx(Skeleton, { className: "h-3 w-[80px]" }),
          /* @__PURE__ */ jsx(Skeleton, { className: "h-3 w-[80px]" }),
          /* @__PURE__ */ jsx(Skeleton, { className: "h-3 w-[80px]" })
        ] })
      ] })
    ] }),
    /* @__PURE__ */ jsxs("div", { className: "flex gap-2", children: [
      /* @__PURE__ */ jsx(Skeleton, { className: "h-9 w-[80px]" }),
      /* @__PURE__ */ jsx(Skeleton, { className: "h-9 w-[80px]" }),
      /* @__PURE__ */ jsx(Skeleton, { className: "h-9 w-[80px]" })
    ] })
  ] }) }) });
}

function useToast() {
  const [toasts, setToasts] = useState([]);
  const addToast = (toast) => {
    const id = Math.random().toString(36).substr(2, 9);
    const newToast = {
      id,
      duration: 5e3,
      // Default 5 seconds
      ...toast
    };
    setToasts((prev) => [...prev, newToast]);
    return id;
  };
  const dismissToast = (id) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  };
  const dismissAll = () => {
    setToasts([]);
  };
  const success = (title, description, options) => addToast({ type: "success", title, description, ...options });
  const error = (title, description, options) => addToast({ type: "error", title, description, ...options });
  const warning = (title, description, options) => addToast({ type: "warning", title, description, ...options });
  const info = (title, description, options) => addToast({ type: "info", title, description, ...options });
  return {
    toasts,
    addToast,
    dismissToast,
    dismissAll,
    success,
    error,
    warning,
    info
  };
}

function FolderDetailView({ folderId }) {
  const [folderData, setFolderData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const toast = useToast();
  const [deleteDialog, setDeleteDialog] = useState({ open: false, item: null, type: "file" });
  const [shareDialog, setShareDialog] = useState({ open: false, item: null });
  const [renameDialog, setRenameDialog] = useState({ open: false, item: null });
  const [createDialog, setCreateDialog] = useState({ open: false, type: "file" });
  const [moveDialog, setMoveDialog] = useState({ open: false, item: null });
  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true);
        const data = await getFolderData(folderId);
        if (data) {
          setFolderData(data);
          setError(null);
        } else {
          setError("Folder not found");
        }
      } catch (err) {
        setError("Failed to load folder data");
        console.error("Error loading folder:", err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [folderId]);
  if (loading) {
    return /* @__PURE__ */ jsxs("div", { className: "space-y-6", children: [
      /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2 text-sm text-muted-foreground", children: [
        /* @__PURE__ */ jsx("a", { href: "/dashboard", className: "hover:text-foreground transition-colors", children: "Dashboard" }),
        /* @__PURE__ */ jsx("span", { children: "/" }),
        /* @__PURE__ */ jsx("span", { className: "text-foreground font-medium", children: "Loading..." })
      ] }),
      /* @__PURE__ */ jsx(HeaderSkeleton, {}),
      /* @__PURE__ */ jsx(FileListSkeleton, { count: 5 })
    ] });
  }
  if (error || !folderData) {
    return /* @__PURE__ */ jsxs("div", { className: "space-y-6", children: [
      /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2 text-sm text-muted-foreground", children: [
        /* @__PURE__ */ jsx("a", { href: "/dashboard", className: "hover:text-foreground transition-colors", children: "Dashboard" }),
        /* @__PURE__ */ jsx("span", { children: "/" }),
        /* @__PURE__ */ jsx("span", { className: "text-foreground font-medium", children: "Error" })
      ] }),
      /* @__PURE__ */ jsx(
        ErrorState,
        {
          title: "Folder not found",
          description: error || "The requested folder could not be found. It may have been moved or deleted.",
          onRetry: () => window.location.reload(),
          showRetry: true
        }
      )
    ] });
  }
  const { folder, subfolders, files } = folderData;
  const folderPermissions = getFolderPermissions(folder);
  const canWrite = folderPermissions.canWrite;
  const canDelete = folderPermissions.canDelete;
  const handleFileAction = (action, file) => {
    switch (action) {
      case "open":
        window.open(`/file/${file.id}`, "_blank");
        break;
      case "delete":
        setDeleteDialog({ open: true, item: file, type: "file" });
        break;
      case "share":
        setShareDialog({ open: true, item: file });
        break;
      case "rename":
        setRenameDialog({ open: true, item: file });
        break;
      case "move":
        setMoveDialog({ open: true, item: file });
        break;
      case "download":
        console.log("Download file:", file.name);
        break;
      default:
        console.log("File action:", action, file.name);
    }
  };
  const handleDelete = () => {
    const itemName = deleteDialog.item?.name;
    const itemType = deleteDialog.type;
    setTimeout(() => {
      toast.success(
        `${itemType === "file" ? "File" : "Folder"} deleted`,
        `"${itemName}" has been moved to trash.`,
        {
          action: {
            label: "Undo",
            onClick: () => {
              toast.info("Restore feature", "This would restore the deleted item.");
            }
          }
        }
      );
    }, 500);
    setDeleteDialog({ open: false, item: null, type: "file" });
  };
  const handleShare = (users, access) => {
    const itemName = shareDialog.item?.name;
    toast.success(
      "Shared successfully",
      `"${itemName}" has been shared with ${users.length} user${users.length > 1 ? "s" : ""}.`
    );
    setShareDialog({ open: false, item: null });
  };
  const handleRename = (newName) => {
    const oldName = renameDialog.item?.name;
    toast.success(
      "Renamed successfully",
      `"${oldName}" has been renamed to "${newName}".`
    );
    setRenameDialog({ open: false, item: null });
  };
  const handleCreate = (name, type) => {
    toast.success(
      `${type === "file" ? "File" : "Folder"} created`,
      `"${name}" has been created in "${folder.name}".`
    );
    setCreateDialog({ open: false, type: "file" });
  };
  const handleMove = (targetFolderId) => {
    const itemName = moveDialog.item?.name;
    toast.success(
      "Moved successfully",
      `"${itemName}" has been moved to the selected folder.`
    );
    setMoveDialog({ open: false, item: null });
  };
  return /* @__PURE__ */ jsxs("div", { className: "space-y-6", children: [
    /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2 text-sm text-muted-foreground", children: [
      /* @__PURE__ */ jsx("a", { href: "/dashboard", className: "hover:text-foreground transition-colors", children: "Dashboard" }),
      /* @__PURE__ */ jsx("span", { children: "/" }),
      /* @__PURE__ */ jsx("span", { className: "text-foreground font-medium", children: folder.name })
    ] }),
    /* @__PURE__ */ jsxs(Card, { children: [
      /* @__PURE__ */ jsx(CardHeader, { children: /* @__PURE__ */ jsxs("div", { className: "flex items-start justify-between", children: [
        /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-4", children: [
          /* @__PURE__ */ jsx(
            "div",
            {
              className: "p-4 rounded-lg flex items-center justify-center",
              style: { backgroundColor: folder.meta.color },
              children: /* @__PURE__ */ jsx(IconFolder, { className: "h-8 w-8 text-white" })
            }
          ),
          /* @__PURE__ */ jsxs("div", { children: [
            /* @__PURE__ */ jsx(CardTitle, { className: "text-2xl mb-2", children: folder.name }),
            /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-4 text-sm text-muted-foreground", children: [
              /* @__PURE__ */ jsxs("span", { className: "flex items-center gap-1", children: [
                /* @__PURE__ */ jsx(IconFile, { className: "h-4 w-4" }),
                folder.meta.fileCount,
                " items"
              ] }),
              /* @__PURE__ */ jsxs("span", { className: "flex items-center gap-1", children: [
                /* @__PURE__ */ jsx(IconCalendar, { className: "h-4 w-4" }),
                "Updated ",
                formatDistanceToNow(new Date(folder.timestamp.updatedAt), { addSuffix: true })
              ] }),
              /* @__PURE__ */ jsxs("span", { className: "flex items-center gap-1", children: [
                /* @__PURE__ */ jsx(IconUsers, { className: "h-4 w-4" }),
                folder.permissions.sharedWith?.length || 0,
                " shared"
              ] })
            ] })
          ] })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2", children: [
          canWrite && /* @__PURE__ */ jsxs(
            Button,
            {
              variant: "outline",
              size: "sm",
              onClick: () => setCreateDialog({ open: true, type: "file" }),
              children: [
                /* @__PURE__ */ jsx(IconPlus, { className: "h-4 w-4 mr-2" }),
                "New File"
              ]
            }
          ),
          folderPermissions.canShare && /* @__PURE__ */ jsxs(
            Button,
            {
              variant: "outline",
              size: "sm",
              onClick: () => setShareDialog({ open: true, item: folder }),
              children: [
                /* @__PURE__ */ jsx(IconShare, { className: "h-4 w-4 mr-2" }),
                "Share"
              ]
            }
          ),
          canWrite && /* @__PURE__ */ jsxs(
            Button,
            {
              variant: "outline",
              size: "sm",
              onClick: () => setRenameDialog({ open: true, item: folder }),
              children: [
                /* @__PURE__ */ jsx(IconEdit, { className: "h-4 w-4 mr-2" }),
                "Rename"
              ]
            }
          ),
          canDelete && /* @__PURE__ */ jsxs(
            Button,
            {
              variant: "outline",
              size: "sm",
              onClick: () => setDeleteDialog({ open: true, item: folder, type: "folder" }),
              children: [
                /* @__PURE__ */ jsx(IconTrash, { className: "h-4 w-4 mr-2" }),
                "Delete"
              ]
            }
          )
        ] })
      ] }) }),
      /* @__PURE__ */ jsxs(CardContent, { children: [
        folder.tags.length > 0 && /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2 mb-4", children: [
          /* @__PURE__ */ jsx(IconTag, { className: "h-4 w-4 text-muted-foreground" }),
          /* @__PURE__ */ jsx("div", { className: "flex flex-wrap gap-1", children: folder.tags.map((tag) => /* @__PURE__ */ jsx(Badge, { variant: "secondary", className: "text-xs", children: tag }, tag)) })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-1 md:grid-cols-3 gap-4 text-sm", children: [
          /* @__PURE__ */ jsxs("div", { children: [
            /* @__PURE__ */ jsx("span", { className: "text-muted-foreground", children: "Category:" }),
            /* @__PURE__ */ jsx("p", { className: "font-medium capitalize", children: folder.category })
          ] }),
          /* @__PURE__ */ jsxs("div", { children: [
            /* @__PURE__ */ jsx("span", { className: "text-muted-foreground", children: "Owner:" }),
            /* @__PURE__ */ jsx("p", { className: "font-medium", children: getUserDisplayName(folder.permissions.owner) })
          ] }),
          /* @__PURE__ */ jsxs("div", { children: [
            /* @__PURE__ */ jsx("span", { className: "text-muted-foreground", children: "Created:" }),
            /* @__PURE__ */ jsx("p", { className: "font-medium", children: formatDistanceToNow(new Date(folder.timestamp.createdAt), { addSuffix: true }) })
          ] })
        ] }),
        folder.permissions.sharedWith && folder.permissions.sharedWith.length > 0 && /* @__PURE__ */ jsxs("div", { className: "mt-4", children: [
          /* @__PURE__ */ jsx("span", { className: "text-sm text-muted-foreground", children: "Shared with:" }),
          /* @__PURE__ */ jsx("div", { className: "flex flex-wrap gap-2 mt-2", children: folder.permissions.sharedWith.map((user) => /* @__PURE__ */ jsxs(Badge, { variant: "outline", className: "text-xs", children: [
            getUserDisplayName(user.id),
            " (",
            getAccessLevelDisplay(user.access),
            ")"
          ] }, user.id)) })
        ] })
      ] })
    ] }),
    subfolders.length > 0 && /* @__PURE__ */ jsx("div", { children: /* @__PURE__ */ jsx(
      FoldersView,
      {
        folders: subfolders,
        showHeadline: true,
        headlineText: "Subfolders",
        openInNew: false
      }
    ) }),
    files.length > 0 && /* @__PURE__ */ jsxs("div", { children: [
      /* @__PURE__ */ jsx("h2", { className: "text-xl font-semibold mb-4", children: "Files" }),
      /* @__PURE__ */ jsx("div", { className: "grid gap-4", children: files.map((file) => /* @__PURE__ */ jsx(FileContextMenu, { file, onAction: handleFileAction, children: /* @__PURE__ */ jsx(Card, { className: "hover:shadow-md transition-shadow", children: /* @__PURE__ */ jsx(CardContent, { className: "p-4", children: /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between", children: [
        /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-4 min-w-0 flex-grow", children: [
          /* @__PURE__ */ jsx("div", { className: "flex-shrink-0 w-12 h-12 rounded-lg overflow-hidden flex items-center justify-center bg-gray-100", children: file.meta.preview.type === "image" ? /* @__PURE__ */ jsx(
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
              children: /* @__PURE__ */ jsx(IconFile, { className: "w-6 h-6" })
            }
          ) }),
          /* @__PURE__ */ jsxs("div", { className: "flex-1 min-w-0", children: [
            /* @__PURE__ */ jsx("h3", { className: "font-medium text-foreground truncate mb-1", children: file.name }),
            /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-4 text-sm text-muted-foreground", children: [
              /* @__PURE__ */ jsx("span", { children: file.size ? formatFileSize(file.size) : "Unknown size" }),
              /* @__PURE__ */ jsx("span", { children: formatDistanceToNow(new Date(file.timestamp.updatedAt), { addSuffix: true }) }),
              /* @__PURE__ */ jsx("span", { className: "flex items-center gap-1", children: file.sharing?.isShared ? /* @__PURE__ */ jsxs(Fragment, { children: [
                /* @__PURE__ */ jsx(IconUsers, { className: "h-3 w-3" }),
                "Shared"
              ] }) : /* @__PURE__ */ jsxs(Fragment, { children: [
                /* @__PURE__ */ jsx(IconEye, { className: "h-3 w-3" }),
                "Private"
              ] }) })
            ] }),
            file.tags.length > 0 && /* @__PURE__ */ jsxs("div", { className: "flex flex-wrap gap-1 mt-2", children: [
              file.tags.slice(0, 3).map((tag) => /* @__PURE__ */ jsx(Badge, { variant: "secondary", className: "text-xs", children: tag }, tag)),
              file.tags.length > 3 && /* @__PURE__ */ jsxs(Badge, { variant: "secondary", className: "text-xs", children: [
                "+",
                file.tags.length - 3,
                " more"
              ] })
            ] })
          ] })
        ] }),
        /* @__PURE__ */ jsx("div", { className: "flex items-center gap-2", children: (() => {
          const filePermissions = getFilePermissions(file);
          return /* @__PURE__ */ jsxs(Fragment, { children: [
            filePermissions.canRead && /* @__PURE__ */ jsx(Button, { asChild: true, variant: "ghost", size: "sm", children: /* @__PURE__ */ jsx("a", { href: `/file/${file.id}`, children: /* @__PURE__ */ jsx(IconEye, { className: "h-4 w-4" }) }) }),
            /* @__PURE__ */ jsx(Button, { variant: "ghost", size: "sm", children: /* @__PURE__ */ jsx(IconDownload, { className: "h-4 w-4" }) }),
            filePermissions.canWrite && /* @__PURE__ */ jsx(Button, { variant: "ghost", size: "sm", children: /* @__PURE__ */ jsx(IconEdit, { className: "h-4 w-4" }) })
          ] });
        })() })
      ] }) }) }) }, file.id)) })
    ] }),
    subfolders.length === 0 && files.length === 0 && /* @__PURE__ */ jsx(
      EmptyState,
      {
        icon: IconFolder,
        title: "This folder is empty",
        description: "There are no files or subfolders in this directory yet. Start by uploading a file or creating a new folder.",
        action: canWrite ? {
          label: "Create New File",
          onClick: () => setCreateDialog({ open: true, type: "file" })
        } : void 0
      }
    ),
    /* @__PURE__ */ jsx(
      DeleteDialog,
      {
        open: deleteDialog.open,
        onOpenChange: (open) => setDeleteDialog({ open, item: null, type: "file" }),
        item: deleteDialog.item,
        type: deleteDialog.type,
        onConfirm: handleDelete
      }
    ),
    /* @__PURE__ */ jsx(
      ShareDialog,
      {
        open: shareDialog.open,
        onOpenChange: (open) => setShareDialog({ open, item: null }),
        item: shareDialog.item,
        onShare: handleShare
      }
    ),
    /* @__PURE__ */ jsx(
      RenameDialog,
      {
        open: renameDialog.open,
        onOpenChange: (open) => setRenameDialog({ open, item: null }),
        item: renameDialog.item,
        onRename: handleRename
      }
    ),
    /* @__PURE__ */ jsx(
      CreateDialog,
      {
        open: createDialog.open,
        onOpenChange: (open) => setCreateDialog({ open, type: "file" }),
        type: createDialog.type,
        parentFolder: folder.name,
        onCreate: handleCreate
      }
    ),
    /* @__PURE__ */ jsx(
      MoveDialog,
      {
        open: moveDialog.open,
        onOpenChange: (open) => setMoveDialog({ open, item: null }),
        item: moveDialog.item,
        availableFolders: subfolders,
        onMove: handleMove
      }
    )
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
  return renderTemplate`${renderComponent($$result, "DashboardLayout", $$DashboardLayout, {}, { "default": ($$result2) => renderTemplate` ${maybeRenderHead()}<div class="p-4 bg-neutral-200 min-h-screen"> <div class="max-w-7xl mx-auto"> ${renderComponent($$result2, "FolderDetailView", FolderDetailView, { "folderId": id, "client:load": true, "client:component-hydration": "load", "client:component-path": "@/components/dashboard/folder-detail-view", "client:component-export": "FolderDetailView" })} </div> </div> ` })} ${renderScript($$result, "D:/work/lexa-history-reset/web/src/pages/folder/[id].astro?astro&type=script&index=0&lang.ts")}`;
}, "D:/work/lexa-history-reset/web/src/pages/folder/[id].astro", void 0);

const $$file = "D:/work/lexa-history-reset/web/src/pages/folder/[id].astro";
const $$url = "/folder/[id]";

const _page = /*#__PURE__*/Object.freeze(/*#__PURE__*/Object.defineProperty({
  __proto__: null,
  default: $$id,
  file: $$file,
  url: $$url
}, Symbol.toStringTag, { value: 'Module' }));

const page = () => _page;

export { page };
