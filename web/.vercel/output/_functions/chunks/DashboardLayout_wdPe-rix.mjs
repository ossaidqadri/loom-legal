import { e as createComponent, f as createAstro, h as addAttribute, k as renderComponent, l as renderHead, r as renderTemplate, n as renderSlot } from './astro/server_IaJ2Mtfa.mjs';
import 'kleur/colors';
/* empty css                      */
import { D as DropdownMenu, b as DropdownMenuTrigger, A as Avatar, e as AvatarImage, f as AvatarFallback, c as DropdownMenuContent, g as DropdownMenuLabel, h as DropdownMenuSeparator, i as DropdownMenuGroup, d as DropdownMenuItem, S as ScrollArea, $ as $$ClientRouter, a as $$Re } from './avatar_BuXd52Nt.mjs';
import { jsx, jsxs, Fragment } from 'react/jsx-runtime';
import * as React from 'react';
import { useState } from 'react';
import { IconDotsVertical, IconUserCircle, IconCreditCard, IconNotification, IconLogout, IconHome, IconMessageCircle, IconScale, IconBook, IconUser, IconShield, IconFileText, IconGlobe, IconMoon, IconSun, IconSettings, IconBell, IconHelpCircle, IconChevronRight, IconExternalLink, IconCheck, IconTrash, IconMenu2, IconX, IconPlus, IconFolder, IconSearch, IconFile } from '@tabler/icons-react';
import { Slot } from '@radix-ui/react-slot';
import { cva } from 'class-variance-authority';
import { c as cn, B as Button } from './button_BsnSGHYh.mjs';
import { XIcon, PanelLeftIcon, ChevronDownIcon, Command, Image, FileText, Plus, File, Folder } from 'lucide-react';
import * as SheetPrimitive from '@radix-ui/react-dialog';
import * as TooltipPrimitive from '@radix-ui/react-tooltip';
import * as AccordionPrimitive from '@radix-ui/react-accordion';
import { useStore } from '@nanostores/react';
import { I as Input } from './input_BTpCnDSz.mjs';
import * as PopoverPrimitive from '@radix-ui/react-popover';
import { atom } from 'nanostores';
import Fuse from 'fuse.js';
import * as SeparatorPrimitive from '@radix-ui/react-separator';
import * as ProgressPrimitive from '@radix-ui/react-progress';
import { formatDistanceToNow } from 'date-fns';
import 'clsx';
/* empty css                             */

const badgeVariants = cva(
  "inline-flex items-center justify-center rounded-md border px-2 py-0.5 text-xs font-medium w-fit whitespace-nowrap shrink-0 [&>svg]:size-3 gap-1 [&>svg]:pointer-events-none focus-visible:border-ring focus-visible:ring-ring/50 focus-visible:ring-[3px] aria-invalid:ring-destructive/20 dark:aria-invalid:ring-destructive/40 aria-invalid:border-destructive transition-[color,box-shadow] overflow-hidden",
  {
    variants: {
      variant: {
        default: "border-transparent bg-primary text-primary-foreground [a&]:hover:bg-primary/90",
        secondary: "border-transparent bg-secondary text-secondary-foreground [a&]:hover:bg-secondary/90",
        destructive: "border-transparent bg-destructive text-white [a&]:hover:bg-destructive/90 focus-visible:ring-destructive/20 dark:focus-visible:ring-destructive/40 dark:bg-destructive/60",
        outline: "text-foreground [a&]:hover:bg-accent [a&]:hover:text-accent-foreground"
      }
    },
    defaultVariants: {
      variant: "default"
    }
  }
);
function Badge({
  className,
  variant,
  asChild = false,
  ...props
}) {
  const Comp = asChild ? Slot : "span";
  return /* @__PURE__ */ jsx(
    Comp,
    {
      "data-slot": "badge",
      className: cn(badgeVariants({ variant }), className),
      ...props
    }
  );
}

const MOBILE_BREAKPOINT = 768;
function useIsMobile() {
  const [isMobile, setIsMobile] = React.useState(void 0);
  React.useEffect(() => {
    const mql = window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT - 1}px)`);
    const onChange = () => {
      setIsMobile(window.innerWidth < MOBILE_BREAKPOINT);
    };
    mql.addEventListener("change", onChange);
    setIsMobile(window.innerWidth < MOBILE_BREAKPOINT);
    return () => mql.removeEventListener("change", onChange);
  }, []);
  return !!isMobile;
}

function Separator({
  className,
  orientation = "horizontal",
  decorative = true,
  ...props
}) {
  return /* @__PURE__ */ jsx(
    SeparatorPrimitive.Root,
    {
      "data-slot": "separator",
      decorative,
      orientation,
      className: cn(
        "bg-border shrink-0 data-[orientation=horizontal]:h-px data-[orientation=horizontal]:w-full data-[orientation=vertical]:h-full data-[orientation=vertical]:w-px",
        className
      ),
      ...props
    }
  );
}

function Sheet({ ...props }) {
  return /* @__PURE__ */ jsx(SheetPrimitive.Root, { "data-slot": "sheet", ...props });
}
function SheetTrigger({
  ...props
}) {
  return /* @__PURE__ */ jsx(SheetPrimitive.Trigger, { "data-slot": "sheet-trigger", ...props });
}
function SheetPortal({
  ...props
}) {
  return /* @__PURE__ */ jsx(SheetPrimitive.Portal, { "data-slot": "sheet-portal", ...props });
}
function SheetOverlay({
  className,
  ...props
}) {
  return /* @__PURE__ */ jsx(
    SheetPrimitive.Overlay,
    {
      "data-slot": "sheet-overlay",
      className: cn(
        "data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 fixed inset-0 z-50 bg-black/50",
        className
      ),
      ...props
    }
  );
}
function SheetContent({
  className,
  children,
  side = "right",
  ...props
}) {
  return /* @__PURE__ */ jsxs(SheetPortal, { children: [
    /* @__PURE__ */ jsx(SheetOverlay, {}),
    /* @__PURE__ */ jsxs(
      SheetPrimitive.Content,
      {
        "data-slot": "sheet-content",
        className: cn(
          "bg-background data-[state=open]:animate-in data-[state=closed]:animate-out fixed z-50 flex flex-col gap-4 shadow-lg transition ease-in-out data-[state=closed]:duration-300 data-[state=open]:duration-500",
          side === "right" && "data-[state=closed]:slide-out-to-right data-[state=open]:slide-in-from-right inset-y-0 right-0 h-full w-3/4 border-l sm:max-w-sm",
          side === "left" && "data-[state=closed]:slide-out-to-left data-[state=open]:slide-in-from-left inset-y-0 left-0 h-full w-3/4 border-r sm:max-w-sm",
          side === "top" && "data-[state=closed]:slide-out-to-top data-[state=open]:slide-in-from-top inset-x-0 top-0 h-auto border-b",
          side === "bottom" && "data-[state=closed]:slide-out-to-bottom data-[state=open]:slide-in-from-bottom inset-x-0 bottom-0 h-auto border-t",
          className
        ),
        ...props,
        children: [
          children,
          /* @__PURE__ */ jsxs(SheetPrimitive.Close, { className: "ring-offset-background focus:ring-ring data-[state=open]:bg-secondary absolute top-4 right-4 rounded-xs opacity-70 transition-opacity hover:opacity-100 focus:ring-2 focus:ring-offset-2 focus:outline-hidden disabled:pointer-events-none", children: [
            /* @__PURE__ */ jsx(XIcon, { className: "size-4" }),
            /* @__PURE__ */ jsx("span", { className: "sr-only", children: "Close" })
          ] })
        ]
      }
    )
  ] });
}
function SheetHeader({ className, ...props }) {
  return /* @__PURE__ */ jsx(
    "div",
    {
      "data-slot": "sheet-header",
      className: cn("flex flex-col gap-1.5 p-4", className),
      ...props
    }
  );
}
function SheetTitle({
  className,
  ...props
}) {
  return /* @__PURE__ */ jsx(
    SheetPrimitive.Title,
    {
      "data-slot": "sheet-title",
      className: cn("text-foreground font-semibold", className),
      ...props
    }
  );
}
function SheetDescription({
  className,
  ...props
}) {
  return /* @__PURE__ */ jsx(
    SheetPrimitive.Description,
    {
      "data-slot": "sheet-description",
      className: cn("text-muted-foreground text-sm", className),
      ...props
    }
  );
}

function TooltipProvider({
  delayDuration = 0,
  ...props
}) {
  return /* @__PURE__ */ jsx(
    TooltipPrimitive.Provider,
    {
      "data-slot": "tooltip-provider",
      delayDuration,
      ...props
    }
  );
}
function Tooltip({
  ...props
}) {
  return /* @__PURE__ */ jsx(TooltipProvider, { children: /* @__PURE__ */ jsx(TooltipPrimitive.Root, { "data-slot": "tooltip", ...props }) });
}
function TooltipTrigger({
  ...props
}) {
  return /* @__PURE__ */ jsx(TooltipPrimitive.Trigger, { "data-slot": "tooltip-trigger", ...props });
}
function TooltipContent({
  className,
  sideOffset = 0,
  children,
  ...props
}) {
  return /* @__PURE__ */ jsx(TooltipPrimitive.Portal, { children: /* @__PURE__ */ jsxs(
    TooltipPrimitive.Content,
    {
      "data-slot": "tooltip-content",
      sideOffset,
      className: cn(
        "bg-primary text-primary-foreground animate-in fade-in-0 zoom-in-95 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 z-50 w-fit origin-(--radix-tooltip-content-transform-origin) rounded-md px-3 py-1.5 text-xs text-balance",
        className
      ),
      ...props,
      children: [
        children,
        /* @__PURE__ */ jsx(TooltipPrimitive.Arrow, { className: "bg-primary fill-primary z-50 size-2.5 translate-y-[calc(-50%_-_2px)] rotate-45 rounded-[2px]" })
      ]
    }
  ) });
}

const SIDEBAR_COOKIE_NAME = "sidebar_state";
const SIDEBAR_COOKIE_MAX_AGE = 60 * 60 * 24 * 7;
const SIDEBAR_WIDTH = "16rem";
const SIDEBAR_WIDTH_MOBILE = "18rem";
const SIDEBAR_WIDTH_ICON = "3rem";
const SIDEBAR_KEYBOARD_SHORTCUT = "d";
const SidebarContext = React.createContext(null);
function useSidebar() {
  const context = React.useContext(SidebarContext);
  if (!context) {
    throw new Error("useSidebar must be used within a SidebarProvider.");
  }
  return context;
}
function SidebarProvider({
  defaultOpen = true,
  open: openProp,
  onOpenChange: setOpenProp,
  className,
  style,
  children,
  ...props
}) {
  const isMobile = useIsMobile();
  const [openMobile, setOpenMobile] = React.useState(false);
  const [_open, _setOpen] = React.useState(defaultOpen);
  const open = openProp ?? _open;
  const setOpen = React.useCallback(
    (value) => {
      const openState = typeof value === "function" ? value(open) : value;
      if (setOpenProp) {
        setOpenProp(openState);
      } else {
        _setOpen(openState);
      }
      document.cookie = `${SIDEBAR_COOKIE_NAME}=${openState}; path=/; max-age=${SIDEBAR_COOKIE_MAX_AGE}`;
    },
    [setOpenProp, open]
  );
  const toggleSidebar = React.useCallback(() => {
    return isMobile ? setOpenMobile((open2) => !open2) : setOpen((open2) => !open2);
  }, [isMobile, setOpen, setOpenMobile]);
  React.useEffect(() => {
    const handleKeyDown = (event) => {
      if (event.key === SIDEBAR_KEYBOARD_SHORTCUT && (event.metaKey || event.ctrlKey)) {
        event.preventDefault();
        toggleSidebar();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [toggleSidebar]);
  const state = open ? "expanded" : "collapsed";
  const contextValue = React.useMemo(
    () => ({
      state,
      open,
      setOpen,
      isMobile,
      openMobile,
      setOpenMobile,
      toggleSidebar
    }),
    [state, open, setOpen, isMobile, openMobile, setOpenMobile, toggleSidebar]
  );
  return /* @__PURE__ */ jsx(SidebarContext.Provider, { value: contextValue, children: /* @__PURE__ */ jsx(TooltipProvider, { delayDuration: 0, children: /* @__PURE__ */ jsx(
    "div",
    {
      "data-slot": "sidebar-wrapper",
      style: {
        "--sidebar-width": SIDEBAR_WIDTH,
        "--sidebar-width-icon": SIDEBAR_WIDTH_ICON,
        ...style
      },
      className: cn(
        "group/sidebar-wrapper has-data-[variant=inset]:bg-sidebar flex min-h-svh w-full",
        className
      ),
      ...props,
      children
    }
  ) }) });
}
function Sidebar({
  side = "left",
  variant = "sidebar",
  collapsible = "offcanvas",
  className,
  children,
  ...props
}) {
  const { isMobile, state, openMobile, setOpenMobile } = useSidebar();
  if (collapsible === "none") {
    return /* @__PURE__ */ jsx(
      "div",
      {
        "data-slot": "sidebar",
        className: cn(
          "bg-sidebar text-sidebar-foreground flex h-full w-(--sidebar-width) flex-col",
          className
        ),
        ...props,
        children
      }
    );
  }
  if (isMobile) {
    return /* @__PURE__ */ jsx(Sheet, { open: openMobile, onOpenChange: setOpenMobile, ...props, children: /* @__PURE__ */ jsxs(
      SheetContent,
      {
        "data-sidebar": "sidebar",
        "data-slot": "sidebar",
        "data-mobile": "true",
        className: "bg-sidebar text-sidebar-foreground w-(--sidebar-width) p-0 [&>button]:hidden",
        style: {
          "--sidebar-width": SIDEBAR_WIDTH_MOBILE
        },
        side,
        children: [
          /* @__PURE__ */ jsxs(SheetHeader, { className: "sr-only", children: [
            /* @__PURE__ */ jsx(SheetTitle, { children: "Sidebar" }),
            /* @__PURE__ */ jsx(SheetDescription, { children: "Displays the mobile sidebar." })
          ] }),
          /* @__PURE__ */ jsx("div", { className: "flex h-full w-full flex-col", children })
        ]
      }
    ) });
  }
  return /* @__PURE__ */ jsxs(
    "div",
    {
      className: "group peer text-sidebar-foreground hidden md:block",
      "data-state": state,
      "data-collapsible": state === "collapsed" ? collapsible : "",
      "data-variant": variant,
      "data-side": side,
      "data-slot": "sidebar",
      children: [
        /* @__PURE__ */ jsx(
          "div",
          {
            "data-slot": "sidebar-gap",
            className: cn(
              "relative w-(--sidebar-width) bg-transparent transition-[width] duration-200 ease-linear",
              "group-data-[collapsible=offcanvas]:w-0",
              "group-data-[side=right]:rotate-180",
              variant === "floating" || variant === "inset" ? "group-data-[collapsible=icon]:w-[calc(var(--sidebar-width-icon)+(--spacing(4)))]" : "group-data-[collapsible=icon]:w-(--sidebar-width-icon)"
            )
          }
        ),
        /* @__PURE__ */ jsx(
          "div",
          {
            "data-slot": "sidebar-container",
            className: cn(
              "fixed inset-y-0 z-10 hidden h-svh w-(--sidebar-width) transition-[left,right,width] duration-200 ease-linear md:flex",
              side === "left" ? "left-0 group-data-[collapsible=offcanvas]:left-[calc(var(--sidebar-width)*-1)]" : "right-0 group-data-[collapsible=offcanvas]:right-[calc(var(--sidebar-width)*-1)]",
              // Adjust the padding for floating and inset variants.
              variant === "floating" || variant === "inset" ? "p-2 group-data-[collapsible=icon]:w-[calc(var(--sidebar-width-icon)+(--spacing(4))+2px)]" : "group-data-[collapsible=icon]:w-(--sidebar-width-icon) group-data-[side=left]:border-r group-data-[side=right]:border-l",
              className
            ),
            ...props,
            children: /* @__PURE__ */ jsx(
              "div",
              {
                "data-sidebar": "sidebar",
                "data-slot": "sidebar-inner",
                className: "bg-sidebar group-data-[variant=floating]:border-sidebar-border flex h-full w-full flex-col group-data-[variant=floating]:rounded-lg group-data-[variant=floating]:border group-data-[variant=floating]:shadow-sm",
                children
              }
            )
          }
        )
      ]
    }
  );
}
function SidebarTrigger({
  className,
  onClick,
  ...props
}) {
  const { toggleSidebar } = useSidebar();
  return /* @__PURE__ */ jsxs(
    Button,
    {
      "data-sidebar": "trigger",
      "data-slot": "sidebar-trigger",
      variant: "ghost",
      size: "icon",
      className: cn("size-7", className),
      onClick: (event) => {
        onClick?.(event);
        toggleSidebar();
      },
      ...props,
      children: [
        /* @__PURE__ */ jsx(PanelLeftIcon, {}),
        /* @__PURE__ */ jsx("span", { className: "sr-only", children: "Toggle Sidebar" })
      ]
    }
  );
}
function SidebarInset({ className, ...props }) {
  return /* @__PURE__ */ jsx(
    "main",
    {
      "data-slot": "sidebar-inset",
      className: cn(
        "bg-background relative flex w-full flex-1 flex-col",
        "md:peer-data-[variant=inset]:m-0 md:peer-data-[variant=inset]:ml-0 md:peer-data-[variant=inset]:rounded-xl md:peer-data-[variant=inset]:shadow-sm md:peer-data-[variant=inset]:peer-data-[state=collapsed]:ml-0 peer-data-[state=collapsed]:rounded-none",
        className
      ),
      ...props
    }
  );
}
function SidebarHeader({ className, ...props }) {
  return /* @__PURE__ */ jsx(
    "div",
    {
      "data-slot": "sidebar-header",
      "data-sidebar": "header",
      className: cn("flex flex-col gap-2 p-2", className),
      ...props
    }
  );
}
function SidebarFooter({ className, ...props }) {
  return /* @__PURE__ */ jsx(
    "div",
    {
      "data-slot": "sidebar-footer",
      "data-sidebar": "footer",
      className: cn("flex flex-col gap-2 p-2", className),
      ...props
    }
  );
}
function SidebarContent({ className, ...props }) {
  return /* @__PURE__ */ jsx(
    "div",
    {
      "data-slot": "sidebar-content",
      "data-sidebar": "content",
      className: cn(
        "flex min-h-0 flex-1 flex-col gap-2 overflow-auto group-data-[collapsible=icon]:overflow-hidden",
        className
      ),
      ...props
    }
  );
}
function SidebarGroup({ className, ...props }) {
  return /* @__PURE__ */ jsx(
    "div",
    {
      "data-slot": "sidebar-group",
      "data-sidebar": "group",
      className: cn("relative flex w-full min-w-0 flex-col p-2", className),
      ...props
    }
  );
}
function SidebarGroupContent({
  className,
  ...props
}) {
  return /* @__PURE__ */ jsx(
    "div",
    {
      "data-slot": "sidebar-group-content",
      "data-sidebar": "group-content",
      className: cn("w-full text-sm", className),
      ...props
    }
  );
}
function SidebarMenu({ className, ...props }) {
  return /* @__PURE__ */ jsx(
    "ul",
    {
      "data-slot": "sidebar-menu",
      "data-sidebar": "menu",
      className: cn("flex w-full min-w-0 flex-col gap-1", className),
      ...props
    }
  );
}
function SidebarMenuItem({ className, ...props }) {
  return /* @__PURE__ */ jsx(
    "li",
    {
      "data-slot": "sidebar-menu-item",
      "data-sidebar": "menu-item",
      className: cn("group/menu-item relative", className),
      ...props
    }
  );
}
const sidebarMenuButtonVariants = cva(
  "peer/menu-button flex w-full items-center gap-2 overflow-hidden rounded-md p-2 text-left text-sm outline-hidden ring-sidebar-ring transition-[width,height,padding] hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:ring-2 active:bg-sidebar-accent active:text-sidebar-accent-foreground disabled:pointer-events-none disabled:opacity-50 group-has-data-[sidebar=menu-action]/menu-item:pr-8 aria-disabled:pointer-events-none aria-disabled:opacity-50 data-[active=true]:bg-sidebar-accent data-[active=true]:font-medium data-[active=true]:text-sidebar-accent-foreground data-[state=open]:hover:bg-sidebar-accent data-[state=open]:hover:text-sidebar-accent-foreground group-data-[collapsible=icon]:size-8! group-data-[collapsible=icon]:p-2! [&>span:last-child]:truncate [&>svg]:size-4 [&>svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
        outline: "bg-background shadow-[0_0_0_1px_hsl(var(--sidebar-border))] hover:bg-sidebar-accent hover:text-sidebar-accent-foreground hover:shadow-[0_0_0_1px_hsl(var(--sidebar-accent))]"
      },
      size: {
        default: "h-8 text-sm",
        sm: "h-7 text-xs",
        lg: "h-12 text-sm group-data-[collapsible=icon]:p-0!"
      }
    },
    defaultVariants: {
      variant: "default",
      size: "default"
    }
  }
);
function SidebarMenuButton({
  asChild = false,
  isActive = false,
  variant = "default",
  size = "default",
  tooltip,
  className,
  ...props
}) {
  const Comp = asChild ? Slot : "button";
  const { isMobile, state } = useSidebar();
  const button = /* @__PURE__ */ jsx(
    Comp,
    {
      "data-slot": "sidebar-menu-button",
      "data-sidebar": "menu-button",
      "data-size": size,
      "data-active": isActive,
      className: cn(sidebarMenuButtonVariants({ variant, size }), className),
      ...props
    }
  );
  if (!tooltip) {
    return button;
  }
  if (typeof tooltip === "string") {
    tooltip = {
      children: tooltip
    };
  }
  return /* @__PURE__ */ jsxs(Tooltip, { children: [
    /* @__PURE__ */ jsx(TooltipTrigger, { asChild: true, children: button }),
    /* @__PURE__ */ jsx(
      TooltipContent,
      {
        side: "right",
        align: "center",
        hidden: state !== "collapsed" || isMobile,
        ...tooltip
      }
    )
  ] });
}

function NavMain({
  items
}) {
  return /* @__PURE__ */ jsx(SidebarGroup, { children: /* @__PURE__ */ jsx(SidebarGroupContent, { children: /* @__PURE__ */ jsx(SidebarMenu, { children: items.map((item) => /* @__PURE__ */ jsx(SidebarMenuItem, { children: /* @__PURE__ */ jsx(
    SidebarMenuButton,
    {
      tooltip: item.title,
      asChild: true,
      className: item.isActive ? "bg-accent text-accent-foreground" : "",
      children: /* @__PURE__ */ jsxs("a", { href: item.url, className: "flex items-center justify-between", children: [
        /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2", children: [
          item.icon && /* @__PURE__ */ jsx(item.icon, { className: "w-4 h-4" }),
          /* @__PURE__ */ jsx("span", { children: item.title })
        ] }),
        item.badge && /* @__PURE__ */ jsx(Badge, { variant: "secondary", className: "ml-auto", children: item.badge })
      ] })
    }
  ) }, item.title)) }) }) });
}

function NavUser({
  user
}) {
  const { isMobile } = useSidebar();
  return /* @__PURE__ */ jsx(SidebarMenu, { children: /* @__PURE__ */ jsx(SidebarMenuItem, { children: /* @__PURE__ */ jsxs(DropdownMenu, { children: [
    /* @__PURE__ */ jsx(DropdownMenuTrigger, { asChild: true, children: /* @__PURE__ */ jsxs(
      SidebarMenuButton,
      {
        size: "lg",
        className: "data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground",
        children: [
          /* @__PURE__ */ jsxs(Avatar, { className: "h-8 w-8 rounded-lg grayscale", children: [
            /* @__PURE__ */ jsx(AvatarImage, { src: user.avatar, alt: user.name }),
            /* @__PURE__ */ jsx(AvatarFallback, { className: "rounded-lg", children: "CN" })
          ] }),
          /* @__PURE__ */ jsxs("div", { className: "grid flex-1 text-left text-sm leading-tight", children: [
            /* @__PURE__ */ jsx("span", { className: "truncate font-medium", children: user.name }),
            /* @__PURE__ */ jsx("span", { className: "text-muted-foreground truncate text-xs", children: user.email })
          ] }),
          /* @__PURE__ */ jsx(IconDotsVertical, { className: "ml-auto size-4" })
        ]
      }
    ) }),
    /* @__PURE__ */ jsxs(
      DropdownMenuContent,
      {
        className: "w-(--radix-dropdown-menu-trigger-width) min-w-56 rounded-lg",
        side: isMobile ? "bottom" : "right",
        align: "end",
        sideOffset: 4,
        children: [
          /* @__PURE__ */ jsx(DropdownMenuLabel, { className: "p-0 font-normal", children: /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2 px-1 py-1.5 text-left text-sm", children: [
            /* @__PURE__ */ jsxs(Avatar, { className: "h-8 w-8 rounded-lg", children: [
              /* @__PURE__ */ jsx(AvatarImage, { src: user.avatar, alt: user.name }),
              /* @__PURE__ */ jsx(AvatarFallback, { className: "rounded-lg", children: "CN" })
            ] }),
            /* @__PURE__ */ jsxs("div", { className: "grid flex-1 text-left text-sm leading-tight", children: [
              /* @__PURE__ */ jsx("span", { className: "truncate font-medium", children: user.name }),
              /* @__PURE__ */ jsx("span", { className: "text-muted-foreground truncate text-xs", children: user.email })
            ] })
          ] }) }),
          /* @__PURE__ */ jsx(DropdownMenuSeparator, {}),
          /* @__PURE__ */ jsxs(DropdownMenuGroup, { children: [
            /* @__PURE__ */ jsxs(DropdownMenuItem, { children: [
              /* @__PURE__ */ jsx(IconUserCircle, {}),
              "Account"
            ] }),
            /* @__PURE__ */ jsxs(DropdownMenuItem, { children: [
              /* @__PURE__ */ jsx(IconCreditCard, {}),
              "Billing"
            ] }),
            /* @__PURE__ */ jsxs(DropdownMenuItem, { children: [
              /* @__PURE__ */ jsx(IconNotification, {}),
              "Notifications"
            ] })
          ] }),
          /* @__PURE__ */ jsx(DropdownMenuSeparator, {}),
          /* @__PURE__ */ jsxs(DropdownMenuItem, { children: [
            /* @__PURE__ */ jsx(IconLogout, {}),
            "Log out"
          ] })
        ]
      }
    )
  ] }) }) });
}

function Accordion({
  ...props
}) {
  return /* @__PURE__ */ jsx(AccordionPrimitive.Root, { "data-slot": "accordion", ...props });
}
function AccordionItem({
  className,
  ...props
}) {
  return /* @__PURE__ */ jsx(
    AccordionPrimitive.Item,
    {
      "data-slot": "accordion-item",
      className: cn("border-b last:border-b-0", className),
      ...props
    }
  );
}
function AccordionTrigger({
  className,
  children,
  ...props
}) {
  return /* @__PURE__ */ jsx(AccordionPrimitive.Header, { className: "flex", children: /* @__PURE__ */ jsxs(
    AccordionPrimitive.Trigger,
    {
      "data-slot": "accordion-trigger",
      className: cn(
        "focus-visible:border-ring focus-visible:ring-ring/50 flex flex-1 items-start justify-between gap-4 rounded-md py-4 text-left text-sm font-medium transition-all outline-none hover:underline focus-visible:ring-[3px] disabled:pointer-events-none disabled:opacity-50 [&[data-state=open]>svg]:rotate-180",
        className
      ),
      ...props,
      children: [
        children,
        /* @__PURE__ */ jsx(ChevronDownIcon, { className: "text-muted-foreground pointer-events-none size-4 shrink-0 translate-y-0.5 transition-transform duration-200" })
      ]
    }
  ) });
}
function AccordionContent({
  className,
  children,
  ...props
}) {
  return /* @__PURE__ */ jsx(
    AccordionPrimitive.Content,
    {
      "data-slot": "accordion-content",
      className: "data-[state=closed]:animate-accordion-up data-[state=open]:animate-accordion-down overflow-hidden text-sm",
      ...props,
      children: /* @__PURE__ */ jsx("div", { className: cn("pt-0 pb-4", className), children })
    }
  );
}

const data = {
  user: {
    name: "shadcn",
    email: "m@example.com",
    avatar: "/avatars/shadcn.jpg"
  },
  navMain: [
    {
      title: "Home",
      url: "/dashboard",
      icon: IconHome,
      isActive: true
    }
    // {
    //   title: "Saved",
    //   url: "#",
    //   icon: IconBookmark,
    //   badge: "24",
    // },
  ],
  lexaEssentials: [
    {
      title: "Chatbot",
      url: "/ai",
      icon: IconMessageCircle
    },
    {
      title: "Judgements",
      url: "/judgments",
      icon: IconScale
    },
    {
      title: "Statutes",
      url: "/statutes",
      icon: IconBook
    }
    // {
    //   title: "Quizzes",
    //   url: "#",
    //   icon: IconQuestionMark,
    // },
  ],
  // documents: [
  //   {
  //     name: "Files",
  //     url: "#",
  //     icon: IconFile,
  //   },
  //   {
  //     name: "Folders",
  //     url: "#",
  //     icon: IconFolder,
  //   },
  // ],
  settings: [
    {
      title: "Account",
      url: "#",
      icon: IconUser
    },
    {
      title: "Privacy Policy",
      url: "#",
      icon: IconShield
    },
    {
      title: "Terms & Conditions",
      url: "#",
      icon: IconFileText
    }
  ]
};
function AppSidebar({ ...props }) {
  return /* @__PURE__ */ jsxs(
    Sidebar,
    {
      collapsible: "offcanvas",
      ...props,
      className: "border-r-0 bg-neutral-200",
      children: [
        /* @__PURE__ */ jsx(SidebarHeader, { children: /* @__PURE__ */ jsx(SidebarMenu, { children: /* @__PURE__ */ jsx(SidebarMenuItem, { children: /* @__PURE__ */ jsx(
          SidebarMenuButton,
          {
            asChild: true,
            className: "data-[slot=sidebar-menu-button]:!p-1.5",
            children: /* @__PURE__ */ jsx("a", { href: "#", children: /* @__PURE__ */ jsx("span", { className: "text-lg font-semibold", children: "Lexa" }) })
          }
        ) }) }) }),
        /* @__PURE__ */ jsxs(
          SidebarContent,
          {
            className: "flex flex-col overflow-y-auto scrollbar-hide",
            children: [
              /* @__PURE__ */ jsx(NavMain, { items: data.navMain }),
              /* @__PURE__ */ jsx("div", { className: "px-2 flex-1", children: /* @__PURE__ */ jsxs(Accordion, { type: "multiple", defaultValue: ["essentials", "documents", "settings"], className: "w-full", children: [
                /* @__PURE__ */ jsxs(AccordionItem, { value: "essentials", className: "border-none", children: [
                  /* @__PURE__ */ jsx(AccordionTrigger, { className: "text-sm font-medium text-muted-foreground py-2 px-0 hover:no-underline", children: "Lexa Essentials" }),
                  /* @__PURE__ */ jsx(AccordionContent, { className: "px-0 pb-2", children: /* @__PURE__ */ jsx("div", { className: "space-y-1", children: data.lexaEssentials.map((item) => /* @__PURE__ */ jsx(SidebarMenuButton, { asChild: true, className: "w-full justify-start", children: /* @__PURE__ */ jsxs("a", { href: item.url, children: [
                    /* @__PURE__ */ jsx(item.icon, { className: "w-4 h-4" }),
                    /* @__PURE__ */ jsx("span", { children: item.title })
                  ] }) }, item.title)) }) })
                ] }),
                /* @__PURE__ */ jsxs(AccordionItem, { value: "settings", className: "border-none", children: [
                  /* @__PURE__ */ jsx(AccordionTrigger, { className: "text-sm font-medium text-muted-foreground py-2 px-0 hover:no-underline", children: "Settings" }),
                  /* @__PURE__ */ jsx(AccordionContent, { className: "px-0 pb-2", children: /* @__PURE__ */ jsx("div", { className: "space-y-1", children: data.settings.map((item) => /* @__PURE__ */ jsx(SidebarMenuButton, { asChild: true, className: "w-full justify-start", children: /* @__PURE__ */ jsxs("a", { href: item.url, children: [
                    /* @__PURE__ */ jsx(item.icon, { className: "w-4 h-4" }),
                    /* @__PURE__ */ jsx("span", { children: item.title })
                  ] }) }, item.title)) }) })
                ] })
              ] }) })
            ]
          }
        ),
        /* @__PURE__ */ jsx(SidebarFooter, { children: /* @__PURE__ */ jsx(NavUser, { user: data.user }) })
      ]
    }
  );
}

function Popover({
  ...props
}) {
  return /* @__PURE__ */ jsx(PopoverPrimitive.Root, { "data-slot": "popover", ...props });
}
function PopoverTrigger({
  ...props
}) {
  return /* @__PURE__ */ jsx(PopoverPrimitive.Trigger, { "data-slot": "popover-trigger", ...props });
}
function PopoverContent({
  className,
  align = "center",
  sideOffset = 4,
  ...props
}) {
  return /* @__PURE__ */ jsx(PopoverPrimitive.Portal, { children: /* @__PURE__ */ jsx(
    PopoverPrimitive.Content,
    {
      "data-slot": "popover-content",
      align,
      sideOffset,
      className: cn(
        "bg-popover text-popover-foreground data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2 z-50 w-72 origin-(--radix-popover-content-transform-origin) rounded-md border p-4 shadow-md outline-hidden",
        className
      ),
      ...props
    }
  ) });
}

const $searchOpen = atom(false);
const $searchQuery = atom("");
const $searchResults = atom([]);
const $currentPage = atom("dashboard");
const $isSearching = atom(false);
const searchActions = {
  open: () => $searchOpen.set(true),
  close: () => {
    $searchOpen.set(false);
    $searchQuery.set("");
    $searchResults.set([]);
    $isSearching.set(false);
  },
  setQuery: (query) => {
    $searchQuery.set(query);
    $isSearching.set(query.length > 0);
  },
  setResults: (results) => $searchResults.set(results),
  setCurrentPage: (page) => $currentPage.set(page)
};

const allFiles = [
	{
		name: "Q3-Report.docx",
		tags: [
			"report",
			"work",
			"2024"
		],
		id: "file-1",
		owner: "user-a",
		sharing: {
			isShared: true,
			sharedWith: [
				{
					id: "user-b",
					access: "editor"
				}
			]
		},
		location: "folder-1",
		timestamp: {
			createdAt: "2024-07-25T10:00:00Z",
			updatedAt: "2024-08-01T15:30:00Z"
		},
		permissions: {
			canRead: true,
			canWrite: true,
			canDelete: true
		},
		size: 2048576,
		meta: {
			showPreview: true,
			preview: {
				type: "image",
				src: "https://placehold.co/100x100?text=DOC",
				srcset: [
				]
			},
			type: {
				mime: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
				extension: "docx"
			}
		}
	},
	{
		name: "Family-Vacation.jpg",
		tags: [
			"photo",
			"vacation",
			"2023"
		],
		id: "file-2",
		owner: "user-a",
		sharing: {
			isShared: false,
			sharedWith: [
			]
		},
		location: "folder-2",
		timestamp: {
			createdAt: "2023-10-31T18:20:00Z",
			updatedAt: "2023-10-31T18:20:00Z"
		},
		permissions: {
			canRead: true,
			canWrite: true,
			canDelete: true
		},
		size: 8388608,
		meta: {
			showPreview: true,
			preview: {
				type: "image",
				src: "https://placehold.co/100x100?text=IMG",
				srcset: [
				]
			},
			type: {
				mime: "image/jpeg",
				extension: "jpg"
			}
		}
	},
	{
		name: "UI-Kit-v2.sketch",
		tags: [
			"design",
			"ui/ux"
		],
		id: "file-3",
		owner: "user-c",
		sharing: {
			isShared: true,
			sharedWith: [
				{
					id: "user-d",
					access: "viewer"
				}
			]
		},
		location: "folder-3",
		timestamp: {
			createdAt: "2024-08-01T15:30:00Z",
			updatedAt: "2024-08-15T16:45:00Z"
		},
		permissions: {
			canRead: true,
			canWrite: true,
			canDelete: true
		},
		size: 45678592,
		meta: {
			showPreview: true,
			preview: {
				type: "image",
				src: "https://placehold.co/100x100?text=SKETCH",
				srcset: [
				]
			},
			type: {
				mime: "application/sketch",
				extension: "sketch"
			}
		}
	},
	{
		name: "Tax-Receipts-2023.pdf",
		tags: [
			"finance",
			"tax",
			"document"
		],
		id: "file-4",
		owner: "user-a",
		sharing: {
			isShared: false,
			sharedWith: [
			]
		},
		location: "folder-4",
		timestamp: {
			createdAt: "2024-01-10T11:45:00Z",
			updatedAt: "2024-01-10T11:45:00Z"
		},
		permissions: {
			canRead: true,
			canWrite: true,
			canDelete: true
		},
		size: 3145728,
		meta: {
			showPreview: true,
			preview: {
				type: "image",
				src: "https://placehold.co/100x100?text=PDF",
				srcset: [
				]
			},
			type: {
				mime: "application/pdf",
				extension: "pdf"
			}
		}
	}
];

const folders = [
	{
		name: "Project Documents",
		tags: [
			"work",
			"project-2024",
			"important"
		],
		category: "work",
		id: "folder-1",
		parentId: null,
		meta: {
			fileCount: 12,
			color: "hsl(142.1 76.2% 36.3%)",
			icon: "folder"
		},
		permissions: {
			owner: "user-a",
			canRead: true,
			canWrite: true,
			canDelete: true,
			sharedWith: [
				{
					id: "user-b",
					access: "editor"
				},
				{
					id: "user-c",
					access: "viewer"
				}
			]
		},
		timestamp: {
			createdAt: "2024-01-15T09:00:00Z",
			updatedAt: "2024-08-15T14:30:00Z"
		}
	},
	{
		name: "Holiday Photos",
		tags: [
			"personal",
			"vacation",
			"memories"
		],
		category: "personal",
		id: "folder-2",
		parentId: null,
		meta: {
			fileCount: 85,
			color: "hsl(210 40% 96.1%)",
			icon: "camera"
		},
		permissions: {
			owner: "user-a",
			canRead: true,
			canWrite: true,
			canDelete: true,
			sharedWith: [
				{
					id: "user-family",
					access: "viewer"
				}
			]
		},
		timestamp: {
			createdAt: "2023-12-01T10:00:00Z",
			updatedAt: "2024-08-18T19:20:00Z"
		}
	},
	{
		name: "Design Assets",
		tags: [
			"work",
			"design",
			"ui/ux"
		],
		category: "design",
		id: "folder-3",
		parentId: null,
		meta: {
			fileCount: 42,
			color: "hsl(222.2 47.4% 11.2%)",
			icon: "image"
		},
		permissions: {
			owner: "user-c",
			canRead: true,
			canWrite: true,
			canDelete: true,
			sharedWith: [
				{
					id: "user-a",
					access: "editor"
				},
				{
					id: "user-b",
					access: "viewer"
				}
			]
		},
		timestamp: {
			createdAt: "2024-02-10T09:30:00Z",
			updatedAt: "2024-08-18T17:15:00Z"
		}
	},
	{
		name: "Financial Records",
		tags: [
			"personal",
			"finance",
			"tax"
		],
		category: "finance",
		id: "folder-4",
		parentId: null,
		meta: {
			fileCount: 15,
			color: "hsl(346.8 77.2% 49.8%)",
			icon: "dollar-sign"
		},
		permissions: {
			owner: "user-a",
			canRead: true,
			canWrite: true,
			canDelete: true,
			sharedWith: [
			]
		},
		timestamp: {
			createdAt: "2024-01-01T00:00:00Z",
			updatedAt: "2024-08-15T11:45:00Z"
		}
	}
];

const templatesData = [
	{
		id: "2",
		title: "Employment Contract",
		description: "Standard Employment Contract",
		category: "Legal",
		tags: [
			"Legal"
		]
	},
	{
		id: "3",
		title: "Non-Disclosure Agreement",
		description: "Confidentiality Agreement",
		category: "Legal",
		tags: [
			"Legal"
		]
	},
	{
		id: "4",
		title: "Service Agreement",
		description: "Professional service contract",
		category: "Business",
		tags: [
			"Business"
		]
	},
	{
		id: "5",
		title: "Lease Agreement",
		description: "Property rental agreement",
		category: "Real Estate",
		tags: [
			"Real Estate"
		]
	}
];

const searchableFiles = allFiles.map((file) => ({
  id: file.id,
  title: file.name,
  subtitle: `${file.tags.join(", ")} • ${new Date(file.timestamp.createdAt).toLocaleDateString()}`,
  description: `File in ${file.location}`,
  type: "file",
  tags: file.tags,
  category: file.meta.type.mime,
  path: `/document/${file.id}`,
  meta: file
}));
const searchableFolders = folders.map((folder) => ({
  id: folder.id,
  title: folder.name,
  subtitle: `${folder.meta.fileCount} files • ${folder.category}`,
  description: folder.tags.join(", "),
  type: "folder",
  tags: folder.tags,
  category: folder.category,
  path: `/folder/${folder.id}`,
  meta: folder
}));
const searchableTemplates = templatesData.map((template) => ({
  id: template.id,
  title: template.title,
  subtitle: template.category,
  description: template.description,
  type: "template",
  tags: template.tags,
  category: template.category,
  path: `/new?template=${template.id}`,
  meta: template
}));
const searchableActions = [
  {
    id: "action-new-document",
    title: "New Document",
    subtitle: "Create a new document",
    description: "Start writing with a blank document",
    type: "action",
    tags: ["create", "new", "document"],
    category: "action",
    path: "/new"
  },
  {
    id: "action-new-folder",
    title: "New Folder",
    subtitle: "Create a new folder",
    description: "Organize your documents in folders",
    type: "action",
    tags: ["create", "new", "folder", "organize"],
    category: "action",
    path: "/dashboard?action=new-folder"
  }
];
const allSearchableItems = [
  ...searchableFiles,
  ...searchableFolders,
  ...searchableTemplates,
  ...searchableActions
];
const fuseOptions = {
  keys: [
    { name: "title", weight: 0.4 },
    { name: "description", weight: 0.3 },
    { name: "tags", weight: 0.2 },
    { name: "category", weight: 0.1 }
  ],
  threshold: 0.3,
  includeScore: true,
  minMatchCharLength: 1
};
const fuse = new Fuse(allSearchableItems, fuseOptions);
const getSearchIcon = (type, meta) => {
  switch (type) {
    case "file":
      if (meta?.type?.mime?.includes("image")) return "image";
      if (meta?.type?.mime?.includes("pdf")) return "file-text";
      if (meta?.type?.mime?.includes("word")) return "file-text";
      return "file";
    case "folder":
      return meta?.icon || "folder";
    case "template":
      return "file-plus";
    case "action":
      return "plus";
    default:
      return "file";
  }
};
const performSearch = (query, currentPage = "dashboard") => {
  if (!query.trim()) {
    return getQuickActions();
  }
  const results = fuse.search(query);
  const searchResults = results.map((result) => ({
    id: result.item.id,
    title: result.item.title,
    subtitle: result.item.subtitle,
    description: result.item.description,
    type: result.item.type,
    icon: getSearchIcon(result.item.type, result.item.meta),
    path: result.item.path,
    tags: result.item.tags,
    category: result.item.category,
    onClick: () => {
      if (result.item.path) {
        window.location.href = result.item.path;
      }
    }
  }));
  return prioritizeResultsByContext(searchResults, currentPage);
};
const getQuickActions = (currentPage) => {
  const quickActions = searchableActions.map((action) => ({
    id: action.id,
    title: action.title,
    subtitle: action.subtitle,
    description: action.description,
    type: action.type,
    icon: getSearchIcon(action.type),
    path: action.path,
    tags: action.tags,
    category: action.category,
    onClick: () => {
      if (action.path) {
        window.location.href = action.path;
      }
    }
  }));
  return quickActions;
};
const prioritizeResultsByContext = (results, currentPage) => {
  if (currentPage === "dashboard") {
    return results.sort((a, b) => {
      const typeOrder = {
        action: 0,
        folder: 1,
        file: 2,
        template: 3,
        client: 4
      };
      return typeOrder[a.type] - typeOrder[b.type];
    });
  }
  if (currentPage.startsWith("folder/")) {
    return results.sort((a, b) => {
      if (a.type === "file" && b.type !== "file") return -1;
      if (b.type === "file" && a.type !== "file") return 1;
      return 0;
    });
  }
  return results;
};

const getIconByType = (type, iconName) => {
  const iconMap = {
    "file": File,
    "folder": Folder,
    "template": FileText,
    "action": Plus,
    "client": File
  };
  if (iconName === "image") return Image;
  if (iconName === "file-text") return FileText;
  if (iconName === "file-plus") return FileText;
  if (iconName === "plus") return Plus;
  const IconComponent = iconMap[type] || File;
  return IconComponent;
};
function AppSearch({
  placeholder = "Search documents, templates, clients...",
  shortcut = ["⌘", "K"],
  children,
  className
}) {
  const open = useStore($searchOpen);
  const query = useStore($searchQuery);
  const results = useStore($searchResults);
  const currentPage = useStore($currentPage);
  const inputRef = React.useRef(null);
  const [selectedIndex, setSelectedIndex] = React.useState(0);
  const handleInputChange = (e) => {
    const newQuery = e.target.value;
    searchActions.setQuery(newQuery);
    const searchResults = performSearch(newQuery, currentPage);
    searchActions.setResults(searchResults);
    setSelectedIndex(0);
  };
  React.useEffect(() => {
    const down = (e) => {
      if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
        e.preventDefault();
        if (open) {
          searchActions.close();
        } else {
          searchActions.open();
          const initialResults = performSearch("", currentPage);
          searchActions.setResults(initialResults);
        }
      }
      if (open) {
        if (e.key === "Escape") {
          e.preventDefault();
          searchActions.close();
        }
        if (e.key === "ArrowDown") {
          e.preventDefault();
          setSelectedIndex((prev) => Math.min(prev + 1, results.length - 1));
        }
        if (e.key === "ArrowUp") {
          e.preventDefault();
          setSelectedIndex((prev) => Math.max(prev - 1, 0));
        }
        if (e.key === "Enter") {
          e.preventDefault();
          if (results[selectedIndex]) {
            results[selectedIndex].onClick();
            searchActions.close();
          }
        }
      }
    };
    document.addEventListener("keydown", down);
    return () => document.removeEventListener("keydown", down);
  }, [open, results, selectedIndex, currentPage]);
  React.useEffect(() => {
    if (open && inputRef.current) {
      const timer = setTimeout(() => {
        inputRef.current?.focus();
      }, 10);
      return () => clearTimeout(timer);
    }
  }, [open]);
  React.useEffect(() => {
    setSelectedIndex(0);
  }, [results]);
  return /* @__PURE__ */ jsxs(Popover, { open, onOpenChange: (newOpen) => {
    if (newOpen) {
      searchActions.open();
      const initialResults = performSearch("", currentPage);
      searchActions.setResults(initialResults);
    } else {
      searchActions.close();
    }
  }, children: [
    /* @__PURE__ */ jsx(PopoverTrigger, { asChild: true, children: children || /* @__PURE__ */ jsxs(
      Button,
      {
        variant: "outline",
        tabIndex: -1,
        className: cn(
          "relative h-16 w-full justify-start text-sm items-center bg-background px-4 duration-150 text-sm text-muted-foreground hover:shadow-sm border-border",
          open ? "rounded-2xl rounded-b-none hover:bg-background border-b-0" : "rounded-md hover:rounded-2xl",
          className
        ),
        type: "button",
        onMouseDown: (e) => e.preventDefault(),
        children: [
          /* @__PURE__ */ jsxs("span", { className: "flex items-center w-full gap-2 text-muted-foreground", tabIndex: -1, children: [
            /* @__PURE__ */ jsx(Command, { className: "size-4" }),
            /* @__PURE__ */ jsx(
              Input,
              {
                ref: inputRef,
                value: query,
                onChange: handleInputChange,
                placeholder,
                autoFocus: true,
                className: "border-0 shadow-none w-full focus-visible:ring-0",
                tabIndex: 0
              }
            )
          ] }),
          !open && /* @__PURE__ */ jsx("kbd", { className: "animate-fade-in pointer-events-none ml-auto hidden h-6 select-none items-center gap-1 rounded border bg-muted px-2 font-mono text-xs font-medium text-muted-foreground sm:flex", children: shortcut.map((key, index) => /* @__PURE__ */ jsxs(React.Fragment, { children: [
            index > 0 && "+",
            /* @__PURE__ */ jsx("span", { children: key })
          ] }, key)) })
        ]
      }
    ) }),
    /* @__PURE__ */ jsx(
      PopoverContent,
      {
        align: "center",
        sideOffset: 0,
        className: "overflow-hidden rounded-b-2xl rounded-t-none border-t border-border/50 m-0 top-0 p-0 w-[var(--radix-popover-trigger-width)]",
        hideCloseButton: true,
        children: /* @__PURE__ */ jsx("div", { className: "max-h-96 overflow-y-auto p-1", children: results.length > 0 ? results.map((item, index) => {
          const IconComponent = getIconByType(item.type, item.icon);
          const isSelected = selectedIndex === index;
          return /* @__PURE__ */ jsxs(
            "button",
            {
              onClick: () => {
                item.onClick();
                searchActions.close();
              },
              className: cn(
                "flex w-full items-center gap-3 rounded-md px-3 py-2 text-left text-sm transition-colors",
                isSelected ? "bg-accent text-accent-foreground" : "hover:bg-accent hover:text-accent-foreground"
              ),
              children: [
                /* @__PURE__ */ jsx("span", { className: cn("flex-shrink-0", isSelected ? "text-accent-foreground" : "text-muted-foreground"), children: /* @__PURE__ */ jsx(IconComponent, { className: "h-4 w-4" }) }),
                /* @__PURE__ */ jsxs("div", { className: "flex-1 min-w-0", children: [
                  /* @__PURE__ */ jsx("div", { className: "font-medium truncate", children: item.title }),
                  item.subtitle && /* @__PURE__ */ jsx("div", { className: "text-xs text-muted-foreground truncate", children: item.subtitle }),
                  item.description && /* @__PURE__ */ jsx("div", { className: "text-xs text-muted-foreground/70 truncate", children: item.description })
                ] }),
                item.type && /* @__PURE__ */ jsx("span", { className: "text-xs text-muted-foreground/50 capitalize", children: item.type })
              ]
            },
            item.id
          );
        }) : /* @__PURE__ */ jsx("div", { className: "px-3 py-6 text-center text-sm text-muted-foreground", children: query ? "No results found." : "Type to search documents, folders, templates..." }) })
      }
    )
  ] });
}

const Progress = React.forwardRef(({ className, value, ...props }, ref) => /* @__PURE__ */ jsx(
  ProgressPrimitive.Root,
  {
    ref,
    className: cn(
      "relative h-4 w-full overflow-hidden rounded-full bg-secondary",
      className
    ),
    ...props,
    children: /* @__PURE__ */ jsx(
      ProgressPrimitive.Indicator,
      {
        className: "h-full w-full flex-1 bg-primary transition-all",
        style: { transform: `translateX(-${100 - (value || 0)}%)` }
      }
    )
  }
));
Progress.displayName = ProgressPrimitive.Root.displayName;

const name = "John Doe";
const email = "john.doe@example.com";
const avatar = "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop&crop=face";
const subscription = {"plan":"Pro"};
const preferences = {"theme":"light"};
const stats = {"filesCreated":127,"foldersCreated":23,"storageUsed":5368709120,"storageLimit":107374182400,"lastLogin":"2024-08-20T15:30:00Z"};
const organization = {"name":"Lexa Legal Services","role":"Owner"};
const currentUser = {
  name,
  email,
  avatar,
  subscription,
  preferences,
  stats,
  organization,
};

function formatBytes(bytes) {
  if (bytes === 0) return "0 Bytes";
  const k = 1024;
  const sizes = ["Bytes", "KB", "MB", "GB", "TB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
}
function AccountPopover() {
  const [open, setOpen] = useState(false);
  const [theme, setTheme] = useState(currentUser.preferences.theme);
  const storagePercentage = currentUser.stats.storageUsed / currentUser.stats.storageLimit * 100;
  const handleThemeToggle = () => {
    const newTheme = theme === "light" ? "dark" : "light";
    setTheme(newTheme);
  };
  const menuItems = [
    {
      icon: IconUser,
      label: "Profile",
      href: "/profile",
      description: "Manage your account"
    },
    {
      icon: IconSettings,
      label: "Settings",
      href: "/settings",
      description: "Preferences and privacy"
    },
    {
      icon: IconBell,
      label: "Notifications",
      href: "/settings/notifications",
      description: "Manage notifications"
    },
    {
      icon: IconCreditCard,
      label: "Billing",
      href: "/settings/billing",
      description: "Subscription and usage"
    },
    {
      icon: IconShield,
      label: "Privacy & Security",
      href: "/settings/security",
      description: "Account security"
    },
    {
      icon: IconHelpCircle,
      label: "Help & Support",
      href: "/help",
      description: "Get help and support"
    }
  ];
  return /* @__PURE__ */ jsxs(Popover, { open, onOpenChange: setOpen, children: [
    /* @__PURE__ */ jsx(PopoverTrigger, { asChild: true, children: /* @__PURE__ */ jsx(Button, { variant: "ghost", className: "p-0 h-auto rounded-full", children: /* @__PURE__ */ jsxs(Avatar, { className: "w-8 h-8", children: [
      /* @__PURE__ */ jsx(AvatarImage, { src: currentUser.avatar, alt: currentUser.name }),
      /* @__PURE__ */ jsx(AvatarFallback, { children: currentUser.name.split(" ").map((n) => n[0]).join("") })
    ] }) }) }),
    /* @__PURE__ */ jsx(PopoverContent, { className: "w-80 p-0", align: "end", children: /* @__PURE__ */ jsxs("div", { className: "p-4", children: [
      /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-3 mb-4", children: [
        /* @__PURE__ */ jsxs(Avatar, { className: "w-12 h-12", children: [
          /* @__PURE__ */ jsx(AvatarImage, { src: currentUser.avatar, alt: currentUser.name }),
          /* @__PURE__ */ jsx(AvatarFallback, { children: currentUser.name.split(" ").map((n) => n[0]).join("") })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "flex-1 min-w-0", children: [
          /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2", children: [
            /* @__PURE__ */ jsx("h3", { className: "font-semibold truncate", children: currentUser.name }),
            /* @__PURE__ */ jsx(Badge, { variant: "secondary", className: "text-xs", children: currentUser.subscription.plan })
          ] }),
          /* @__PURE__ */ jsx("p", { className: "text-sm text-muted-foreground truncate", children: currentUser.email }),
          /* @__PURE__ */ jsxs("p", { className: "text-xs text-muted-foreground", children: [
            currentUser.organization.role,
            " at ",
            currentUser.organization.name
          ] })
        ] })
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-2 gap-3 mb-4", children: [
        /* @__PURE__ */ jsxs("div", { className: "text-center p-2 rounded-lg bg-muted/50", children: [
          /* @__PURE__ */ jsx("div", { className: "text-lg font-semibold", children: currentUser.stats.filesCreated }),
          /* @__PURE__ */ jsx("div", { className: "text-xs text-muted-foreground", children: "Files Created" })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "text-center p-2 rounded-lg bg-muted/50", children: [
          /* @__PURE__ */ jsx("div", { className: "text-lg font-semibold", children: currentUser.stats.foldersCreated }),
          /* @__PURE__ */ jsx("div", { className: "text-xs text-muted-foreground", children: "Folders" })
        ] })
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "mb-4", children: [
        /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between text-sm mb-2", children: [
          /* @__PURE__ */ jsx("span", { className: "text-muted-foreground", children: "Storage used" }),
          /* @__PURE__ */ jsxs("span", { className: "font-medium", children: [
            formatBytes(currentUser.stats.storageUsed),
            " / ",
            formatBytes(currentUser.stats.storageLimit)
          ] })
        ] }),
        /* @__PURE__ */ jsx(Progress, { value: storagePercentage, className: "h-2" }),
        /* @__PURE__ */ jsxs("div", { className: "text-xs text-muted-foreground mt-1", children: [
          (100 - storagePercentage).toFixed(1),
          "% remaining"
        ] })
      ] }),
      /* @__PURE__ */ jsx(Separator, { className: "my-4" }),
      /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between mb-4", children: [
        /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2", children: [
          /* @__PURE__ */ jsx(IconGlobe, { className: "h-4 w-4 text-muted-foreground" }),
          /* @__PURE__ */ jsx("span", { className: "text-sm", children: "Theme" })
        ] }),
        /* @__PURE__ */ jsx(
          Button,
          {
            variant: "ghost",
            size: "sm",
            onClick: handleThemeToggle,
            className: "h-8 w-8 p-0",
            children: theme === "light" ? /* @__PURE__ */ jsx(IconMoon, { className: "h-4 w-4" }) : /* @__PURE__ */ jsx(IconSun, { className: "h-4 w-4" })
          }
        )
      ] }),
      /* @__PURE__ */ jsx(Separator, { className: "my-4" }),
      /* @__PURE__ */ jsx("div", { className: "space-y-1", children: menuItems.map((item) => /* @__PURE__ */ jsxs(
        "a",
        {
          href: item.href,
          className: "flex items-center gap-3 w-full p-2 rounded-lg hover:bg-muted/50 transition-colors group",
          onClick: () => setOpen(false),
          children: [
            /* @__PURE__ */ jsx(item.icon, { className: "h-4 w-4 text-muted-foreground group-hover:text-foreground" }),
            /* @__PURE__ */ jsxs("div", { className: "flex-1 min-w-0", children: [
              /* @__PURE__ */ jsx("div", { className: "text-sm font-medium", children: item.label }),
              /* @__PURE__ */ jsx("div", { className: "text-xs text-muted-foreground", children: item.description })
            ] }),
            /* @__PURE__ */ jsx(IconChevronRight, { className: "h-4 w-4 text-muted-foreground group-hover:text-foreground" })
          ]
        },
        item.label
      )) }),
      /* @__PURE__ */ jsx(Separator, { className: "my-4" }),
      /* @__PURE__ */ jsxs("div", { className: "text-xs text-muted-foreground mb-3", children: [
        "Last login: ",
        formatDistanceToNow(new Date(currentUser.stats.lastLogin), { addSuffix: true })
      ] }),
      /* @__PURE__ */ jsxs(
        Button,
        {
          variant: "ghost",
          className: "w-full justify-start text-red-600 hover:text-red-700 hover:bg-red-50",
          onClick: () => {
            setOpen(false);
          },
          children: [
            /* @__PURE__ */ jsx(IconLogout, { className: "h-4 w-4 mr-2" }),
            "Sign Out"
          ]
        }
      )
    ] }) })
  ] });
}

const notificationsData = [
	{
		id: "notif-1",
		type: "file_shared",
		title: "File shared with you",
		message: "Jane Smith shared 'Q3-Report.docx' with you",
		timestamp: "2024-08-20T14:30:00Z",
		read: false,
		actionUrl: "/file/file-1",
		avatar: "https://images.unsplash.com/photo-1494790108755-2616b612b786?w=40&h=40&fit=crop&crop=face",
		metadata: {
			sharedBy: "user-b",
			fileName: "Q3-Report.docx",
			access: "editor"
		}
	},
	{
		id: "notif-2",
		type: "folder_updated",
		title: "Folder updated",
		message: "New files added to 'Project Documents'",
		timestamp: "2024-08-20T12:15:00Z",
		read: false,
		actionUrl: "/folder/folder-1",
		avatar: null,
		metadata: {
			folderName: "Project Documents",
			filesAdded: 3
		}
	},
	{
		id: "notif-3",
		type: "storage_warning",
		title: "Storage almost full",
		message: "You're using 85% of your storage. Consider upgrading your plan.",
		timestamp: "2024-08-20T10:00:00Z",
		read: true,
		actionUrl: "/settings/billing",
		avatar: null,
		metadata: {
			usagePercent: 85,
			storageUsed: "4.8 GB",
			storageLimit: "5 GB"
		}
	},
	{
		id: "notif-4",
		type: "comment",
		title: "New comment",
		message: "Mike Johnson commented on 'UI-Kit-v2.sketch'",
		timestamp: "2024-08-19T16:45:00Z",
		read: true,
		actionUrl: "/file/file-3",
		avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=40&h=40&fit=crop&crop=face",
		metadata: {
			commentBy: "user-c",
			fileName: "UI-Kit-v2.sketch",
			comment: "Love the new color scheme!"
		}
	},
	{
		id: "notif-5",
		type: "system",
		title: "System maintenance",
		message: "Scheduled maintenance on Aug 25, 2024 at 2:00 AM UTC",
		timestamp: "2024-08-18T09:00:00Z",
		read: true,
		actionUrl: null,
		avatar: null,
		metadata: {
			maintenanceDate: "2024-08-25T02:00:00Z",
			duration: "2 hours"
		}
	}
];

const notificationIcons = {
  file_shared: IconExternalLink,
  folder_updated: IconExternalLink,
  storage_warning: IconBell,
  comment: IconExternalLink,
  system: IconSettings
};
const notificationColors = {
  file_shared: "bg-blue-500",
  folder_updated: "bg-green-500",
  storage_warning: "bg-orange-500",
  comment: "bg-purple-500",
  system: "bg-gray-500"
};
function NotificationsPopover() {
  const [open, setOpen] = useState(false);
  const [notifications, setNotifications] = useState(notificationsData);
  const unreadCount = notifications.filter((n) => !n.read).length;
  const markAsRead = (id) => {
    setNotifications(
      (prev) => prev.map((n) => n.id === id ? { ...n, read: true } : n)
    );
  };
  const markAllAsRead = () => {
    setNotifications(
      (prev) => prev.map((n) => ({ ...n, read: true }))
    );
  };
  const deleteNotification = (id) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };
  const handleNotificationClick = (notification) => {
    if (!notification.read) {
      markAsRead(notification.id);
    }
    if (notification.actionUrl) {
      window.open(notification.actionUrl, "_blank");
    }
    setOpen(false);
  };
  return /* @__PURE__ */ jsxs(Popover, { open, onOpenChange: setOpen, children: [
    /* @__PURE__ */ jsx(PopoverTrigger, { asChild: true, children: /* @__PURE__ */ jsxs(Button, { variant: "ghost", size: "sm", className: "relative p-2 rounded-full", children: [
      /* @__PURE__ */ jsx(IconBell, { className: "w-5 h-5" }),
      unreadCount > 0 && /* @__PURE__ */ jsx(
        Badge,
        {
          variant: "destructive",
          className: "absolute -top-1 -right-1 h-5 w-5 text-xs p-0 flex items-center justify-center",
          children: unreadCount > 9 ? "9+" : unreadCount
        }
      )
    ] }) }),
    /* @__PURE__ */ jsx(PopoverContent, { className: "w-96 p-0", align: "end", children: /* @__PURE__ */ jsxs("div", { className: "p-4", children: [
      /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between mb-4", children: [
        /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2", children: [
          /* @__PURE__ */ jsx("h3", { className: "font-semibold", children: "Notifications" }),
          unreadCount > 0 && /* @__PURE__ */ jsxs(Badge, { variant: "secondary", className: "text-xs", children: [
            unreadCount,
            " new"
          ] })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-1", children: [
          unreadCount > 0 && /* @__PURE__ */ jsx(
            Button,
            {
              variant: "ghost",
              size: "sm",
              onClick: markAllAsRead,
              className: "text-xs h-7",
              children: "Mark all read"
            }
          ),
          /* @__PURE__ */ jsx(
            Button,
            {
              variant: "ghost",
              size: "sm",
              className: "p-1 h-7 w-7",
              onClick: () => setOpen(false),
              children: /* @__PURE__ */ jsx(IconSettings, { className: "h-4 w-4" })
            }
          )
        ] })
      ] }),
      notifications.length === 0 ? (
        /* Empty State */
        /* @__PURE__ */ jsxs("div", { className: "text-center py-12", children: [
          /* @__PURE__ */ jsx(IconBell, { className: "h-12 w-12 text-muted-foreground mx-auto mb-4" }),
          /* @__PURE__ */ jsx("h4", { className: "font-medium mb-2", children: "No notifications" }),
          /* @__PURE__ */ jsx("p", { className: "text-sm text-muted-foreground", children: "You're all caught up! New notifications will appear here." })
        ] })
      ) : (
        /* Notifications List */
        /* @__PURE__ */ jsx(ScrollArea, { className: "h-96", children: /* @__PURE__ */ jsx("div", { className: "space-y-1", children: notifications.map((notification, index) => {
          const IconComponent = notificationIcons[notification.type] || IconBell;
          const iconColor = notificationColors[notification.type] || "bg-gray-500";
          return /* @__PURE__ */ jsxs("div", { children: [
            /* @__PURE__ */ jsxs(
              "div",
              {
                className: `group flex items-start gap-3 p-3 rounded-lg cursor-pointer transition-colors ${!notification.read ? "bg-blue-50 hover:bg-blue-100" : "hover:bg-muted/50"}`,
                onClick: () => handleNotificationClick(notification),
                children: [
                  /* @__PURE__ */ jsxs("div", { className: "flex-shrink-0", children: [
                    notification.avatar ? /* @__PURE__ */ jsxs(Avatar, { className: "w-8 h-8", children: [
                      /* @__PURE__ */ jsx(AvatarImage, { src: notification.avatar }),
                      /* @__PURE__ */ jsx(AvatarFallback, { children: /* @__PURE__ */ jsx(IconComponent, { className: "h-4 w-4" }) })
                    ] }) : /* @__PURE__ */ jsx("div", { className: `w-8 h-8 rounded-full ${iconColor} flex items-center justify-center`, children: /* @__PURE__ */ jsx(IconComponent, { className: "h-4 w-4 text-white" }) }),
                    !notification.read && /* @__PURE__ */ jsx("div", { className: "w-2 h-2 bg-blue-500 rounded-full absolute -mt-6 ml-6" })
                  ] }),
                  /* @__PURE__ */ jsx("div", { className: "flex-1 min-w-0", children: /* @__PURE__ */ jsxs("div", { className: "flex items-start justify-between", children: [
                    /* @__PURE__ */ jsxs("div", { className: "flex-1 min-w-0", children: [
                      /* @__PURE__ */ jsx("h4", { className: "text-sm font-medium truncate", children: notification.title }),
                      /* @__PURE__ */ jsx("p", { className: "text-sm text-muted-foreground mt-1", children: notification.message }),
                      /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2 mt-2", children: [
                        /* @__PURE__ */ jsx("span", { className: "text-xs text-muted-foreground", children: formatDistanceToNow(new Date(notification.timestamp), { addSuffix: true }) }),
                        notification.actionUrl && /* @__PURE__ */ jsx(IconExternalLink, { className: "h-3 w-3 text-muted-foreground" })
                      ] })
                    ] }),
                    /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity", children: [
                      !notification.read && /* @__PURE__ */ jsx(
                        Button,
                        {
                          variant: "ghost",
                          size: "sm",
                          className: "p-1 h-6 w-6",
                          onClick: (e) => {
                            e.stopPropagation();
                            markAsRead(notification.id);
                          },
                          children: /* @__PURE__ */ jsx(IconCheck, { className: "h-3 w-3" })
                        }
                      ),
                      /* @__PURE__ */ jsx(
                        Button,
                        {
                          variant: "ghost",
                          size: "sm",
                          className: "p-1 h-6 w-6 text-red-500 hover:text-red-600",
                          onClick: (e) => {
                            e.stopPropagation();
                            deleteNotification(notification.id);
                          },
                          children: /* @__PURE__ */ jsx(IconTrash, { className: "h-3 w-3" })
                        }
                      )
                    ] })
                  ] }) })
                ]
              }
            ),
            index < notifications.length - 1 && /* @__PURE__ */ jsx(Separator, { className: "my-1" })
          ] }, notification.id);
        }) }) })
      ),
      notifications.length > 0 && /* @__PURE__ */ jsxs(Fragment, { children: [
        /* @__PURE__ */ jsx(Separator, { className: "my-4" }),
        /* @__PURE__ */ jsx("div", { className: "flex justify-center", children: /* @__PURE__ */ jsx(
          Button,
          {
            variant: "ghost",
            size: "sm",
            className: "text-xs",
            onClick: () => {
              setOpen(false);
              window.open("/notifications", "_blank");
            },
            children: "View all notifications"
          }
        ) })
      ] })
    ] }) })
  ] });
}

function MobileNavigation({ currentPage = "dashboard" }) {
  const [open, setOpen] = useState(false);
  const mainMenuItems = [
    { icon: IconHome, label: "Dashboard", href: "/dashboard", count: 0 },
    { icon: IconFile, label: "Recent Files", href: "/files", count: 4 },
    { icon: IconFolder, label: "All Folders", href: "/folders", count: folders.length }
  ];
  const quickActions = [
    { icon: IconPlus, label: "New File", action: "new-file" },
    { icon: IconFolder, label: "New Folder", action: "new-folder" },
    { icon: IconSearch, label: "Search", action: "search" }
  ];
  return /* @__PURE__ */ jsx("div", { className: "md:hidden", children: /* @__PURE__ */ jsxs(Sheet, { open, onOpenChange: setOpen, children: [
    /* @__PURE__ */ jsx(SheetTrigger, { asChild: true, children: /* @__PURE__ */ jsx(Button, { variant: "ghost", size: "sm", className: "p-2", children: /* @__PURE__ */ jsx(IconMenu2, { className: "h-5 w-5" }) }) }),
    /* @__PURE__ */ jsx(SheetContent, { side: "left", className: "w-80 p-0", children: /* @__PURE__ */ jsxs("div", { className: "flex flex-col h-full", children: [
      /* @__PURE__ */ jsxs("div", { className: "p-4 border-b", children: [
        /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between mb-4", children: [
          /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-3", children: [
            /* @__PURE__ */ jsxs(Avatar, { className: "w-10 h-10", children: [
              /* @__PURE__ */ jsx(AvatarImage, { src: currentUser.avatar, alt: currentUser.name }),
              /* @__PURE__ */ jsx(AvatarFallback, { children: currentUser.name.split(" ").map((n) => n[0]).join("") })
            ] }),
            /* @__PURE__ */ jsxs("div", { children: [
              /* @__PURE__ */ jsx("h3", { className: "font-semibold", children: currentUser.name }),
              /* @__PURE__ */ jsx("p", { className: "text-sm text-muted-foreground", children: currentUser.organization.name })
            ] })
          ] }),
          /* @__PURE__ */ jsx(Button, { variant: "ghost", size: "sm", onClick: () => setOpen(false), children: /* @__PURE__ */ jsx(IconX, { className: "h-4 w-4" }) })
        ] }),
        /* @__PURE__ */ jsx("div", { className: "grid grid-cols-3 gap-2", children: quickActions.map((action) => /* @__PURE__ */ jsxs(
          Button,
          {
            variant: "outline",
            size: "sm",
            className: "flex flex-col gap-1 h-auto py-3",
            onClick: () => {
              console.log("Quick action:", action.action);
              setOpen(false);
            },
            children: [
              /* @__PURE__ */ jsx(action.icon, { className: "h-4 w-4" }),
              /* @__PURE__ */ jsx("span", { className: "text-xs", children: action.label })
            ]
          },
          action.action
        )) })
      ] }),
      /* @__PURE__ */ jsxs(ScrollArea, { className: "flex-1 px-4", children: [
        /* @__PURE__ */ jsxs("div", { className: "py-4 space-y-2", children: [
          /* @__PURE__ */ jsx("h4", { className: "text-sm font-medium text-muted-foreground mb-3", children: "NAVIGATION" }),
          mainMenuItems.map((item) => /* @__PURE__ */ jsxs(
            "a",
            {
              href: item.href,
              className: `flex items-center justify-between p-3 rounded-lg transition-colors ${currentPage === item.href.slice(1) ? "bg-primary text-primary-foreground" : "hover:bg-muted"}`,
              onClick: () => setOpen(false),
              children: [
                /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-3", children: [
                  /* @__PURE__ */ jsx(item.icon, { className: "h-5 w-5" }),
                  /* @__PURE__ */ jsx("span", { className: "font-medium", children: item.label })
                ] }),
                item.count > 0 && /* @__PURE__ */ jsx(Badge, { variant: "secondary", className: "text-xs", children: item.count })
              ]
            },
            item.href
          ))
        ] }),
        /* @__PURE__ */ jsx(Separator, { className: "my-4" }),
        /* @__PURE__ */ jsxs("div", { className: "py-4 space-y-2", children: [
          /* @__PURE__ */ jsx("h4", { className: "text-sm font-medium text-muted-foreground mb-3", children: "FOLDERS" }),
          folders.slice(0, 6).map((folder) => /* @__PURE__ */ jsxs(
            "a",
            {
              href: `/folder/${folder.id}`,
              className: "flex items-center justify-between p-3 rounded-lg hover:bg-muted transition-colors",
              onClick: () => setOpen(false),
              children: [
                /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-3", children: [
                  /* @__PURE__ */ jsx(
                    "div",
                    {
                      className: "w-4 h-4 rounded-sm",
                      style: { backgroundColor: folder.meta.color }
                    }
                  ),
                  /* @__PURE__ */ jsx("span", { className: "font-medium truncate", children: folder.name })
                ] }),
                /* @__PURE__ */ jsx(Badge, { variant: "outline", className: "text-xs", children: folder.meta.fileCount })
              ]
            },
            folder.id
          )),
          folders.length > 6 && /* @__PURE__ */ jsxs(
            "a",
            {
              href: "/folders",
              className: "flex items-center justify-center p-3 text-sm text-muted-foreground hover:text-foreground transition-colors",
              onClick: () => setOpen(false),
              children: [
                "View all folders (",
                folders.length - 6,
                " more)"
              ]
            }
          )
        ] }),
        /* @__PURE__ */ jsx(Separator, { className: "my-4" }),
        /* @__PURE__ */ jsxs("div", { className: "py-4 space-y-2", children: [
          /* @__PURE__ */ jsx("h4", { className: "text-sm font-medium text-muted-foreground mb-3", children: "ACCOUNT" }),
          /* @__PURE__ */ jsxs(
            "a",
            {
              href: "/profile",
              className: "flex items-center gap-3 p-3 rounded-lg hover:bg-muted transition-colors",
              onClick: () => setOpen(false),
              children: [
                /* @__PURE__ */ jsx(IconUser, { className: "h-5 w-5" }),
                /* @__PURE__ */ jsx("span", { className: "font-medium", children: "Profile" })
              ]
            }
          ),
          /* @__PURE__ */ jsxs(
            "a",
            {
              href: "/settings",
              className: "flex items-center gap-3 p-3 rounded-lg hover:bg-muted transition-colors",
              onClick: () => setOpen(false),
              children: [
                /* @__PURE__ */ jsx(IconBell, { className: "h-5 w-5" }),
                /* @__PURE__ */ jsx("span", { className: "font-medium", children: "Settings" })
              ]
            }
          )
        ] })
      ] }),
      /* @__PURE__ */ jsx("div", { className: "p-4 border-t", children: /* @__PURE__ */ jsxs("div", { className: "text-xs text-muted-foreground text-center", children: [
        /* @__PURE__ */ jsx("p", { children: "© 2024 Lexa Legal Services" }),
        /* @__PURE__ */ jsx("p", { className: "mt-1", children: "Version 1.0.0" })
      ] }) })
    ] }) })
  ] }) });
}

function SiteHeader() {
  const searchOpen = useStore($searchOpen);
  const isSearching = useStore($isSearching);
  const isMobile = useIsMobile();
  const shouldHideSidebarTrigger = (searchOpen || isSearching) && isMobile;
  return /* @__PURE__ */ jsx("header", { className: "flex h-(--header-height) shrink-0 items-center gap-2 transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-(--header-height) mb-4", children: /* @__PURE__ */ jsxs("div", { className: "flex w-full items-center gap-4 px-4 lg:px-6", children: [
    /* @__PURE__ */ jsx(SidebarTrigger, { className: cn(
      "transition-opacity duration-200",
      shouldHideSidebarTrigger ? "md:opacity-100 opacity-0 pointer-events-none md:pointer-events-auto" : "opacity-100"
    ) }),
    /* @__PURE__ */ jsx("div", { className: cn(
      "flex-1 transition-all duration-200",
      searchOpen || isSearching ? "max-w-full" : "max-w-xl mx-auto"
    ), children: /* @__PURE__ */ jsx(
      AppSearch,
      {
        placeholder: "Search documents, folders, templates...",
        className: cn(
          "transition-all duration-200",
          searchOpen || isSearching ? "h-12" : "h-10"
        )
      }
    ) }),
    /* @__PURE__ */ jsxs("div", { className: cn(
      "items-center gap-3 transition-opacity duration-200",
      searchOpen || isSearching ? "hidden" : "flex"
    ), children: [
      /* @__PURE__ */ jsxs("div", { className: "hidden md:flex items-center gap-3", children: [
        /* @__PURE__ */ jsx(NotificationsPopover, {}),
        /* @__PURE__ */ jsx(AccountPopover, {})
      ] }),
      /* @__PURE__ */ jsxs("div", { className: "md:hidden flex items-center gap-2", children: [
        /* @__PURE__ */ jsx(NotificationsPopover, {}),
        /* @__PURE__ */ jsx(MobileNavigation, {})
      ] })
    ] })
  ] }) });
}

function Page({ children }) {
  return /* @__PURE__ */ jsxs(
    SidebarProvider,
    {
      style: {
        "--sidebar-width": "calc(var(--spacing) * 72)",
        "--header-height": "calc(var(--spacing) * 12)"
      },
      children: [
        /* @__PURE__ */ jsx(AppSidebar, { variant: "inset" }),
        /* @__PURE__ */ jsxs(SidebarInset, { className: "overflow-hidden border", children: [
          /* @__PURE__ */ jsx(SiteHeader, {}),
          /* @__PURE__ */ jsx("div", { className: "overflow-y-auto w-full h-[calc(100vh-var(--header-height))] -scrollbar-hide", children })
        ] })
      ]
    }
  );
}

const $$Astro = createAstro();
const $$DashboardLayout = createComponent(($$result, $$props, $$slots) => {
  const Astro2 = $$result.createAstro($$Astro, $$props, $$slots);
  Astro2.self = $$DashboardLayout;
  const { title } = Astro2.props;
  return renderTemplate`<html lang="en" data-astro-cid-kqx5um5x> <head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1"><link rel="icon" type="image/svg+xml" href="/favicon.svg"><meta name="generator"${addAttribute(Astro2.generator, "content")}><title>${title ?? "Lexa - Dashboard"}</title>${renderComponent($$result, "ClientRouter", $$ClientRouter, { "data-astro-cid-kqx5um5x": true })}${renderComponent($$result, "RE", $$Re, { "data-astro-cid-kqx5um5x": true })}${renderHead()}</head> <body data-astro-cid-kqx5um5x> ${renderComponent($$result, "ReactDashboard", Page, { "client:load": true, "client:component-hydration": "load", "client:component-path": "@/components/dashboard/Dashboard", "client:component-export": "default", "data-astro-cid-kqx5um5x": true }, { "default": ($$result2) => renderTemplate` ${renderSlot($$result2, $$slots["default"])} ` })} </body></html>`;
}, "D:/work/lexa-history-reset/web/src/layouts/DashboardLayout.astro", void 0);

export { $$DashboardLayout as $, AppSearch as A, Badge as B, allFiles as a, folders as f };
