import * as React from "react";
import { Command } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

interface SearchResult {
    title: string;
    subtitle?: string;
    icon?: React.ReactNode;
    onClick: () => void;
}

interface SearchModalProps {
    placeholder?: string;
    results?: SearchResult[];
    onSearch?: (query: string) => void;
    shortcut?: string[];
    children?: React.ReactNode;
    className?: string;
}

export function AppSearch({
    placeholder = "Search documents, templates, clients...",
    results = [],
    onSearch,
    shortcut = ["⌘", "K"],
    children,
    className,
}: SearchModalProps) {
    const [open, setOpen] = React.useState(false);
    const [query, setQuery] = React.useState("");
    const inputRef = React.useRef<HTMLInputElement>(null);

    // Handle search input change
    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setQuery(e.target.value);
        onSearch?.(e.target.value);
    };

    // Open on Cmd+K / Ctrl+K
    React.useEffect(() => {
        const down = (e: KeyboardEvent) => {
            if (e.key === "k" && (e.metaKey || e.ctrlKey)) {
                e.preventDefault();
                setOpen((open) => !open);
            }
        };
        document.addEventListener("keydown", down);
        return () => document.removeEventListener("keydown", down);
    }, []);

    // Focus input when popover opens
    React.useEffect(() => {
        if (open && inputRef.current) {
            // Delay focus to ensure DOM is ready
            const timer = setTimeout(() => {
                inputRef.current?.focus();
            }, 10);
            return () => clearTimeout(timer);
        }
    }, [open]);

    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
                {children || (
                    <Button
                        variant="outline"
                        tabIndex={-1}
                        className={cn(
                            "relative h-16 w-full justify-start text-sm items-center bg-background px-4 duration-150 text-sm text-muted-foreground hover:shadow-sm",
                            open ? "rounded-2xl rounded-b-none hover:bg-background" : "rounded-md hover:rounded-2xl",
                            className
                        )}
                        type="button"
                        onMouseDown={(e) => e.preventDefault()} // Prevents focus loss
                    >
                        <span className="flex items-center w-full gap-2 text-muted-foreground" tabIndex={-1}>
                            <Command className="size-4" />
                            <Input
                                ref={inputRef}
                                value={query}
                                onChange={handleInputChange}
                                placeholder={placeholder}
                                autoFocus
                                className="border-0 shadow-none w-full focus-visible:ring-0"
                                tabIndex={0}
                            />
                        </span>
                        {!open && <kbd className="animate-fade-in pointer-events-none ml-auto hidden h-8 select-none items-center gap-1 rounded border bg-muted px-4 font-mono text-sm font-medium text-muted-foreground sm:flex">
                            {shortcut.map((key, index) => (
                                <React.Fragment key={key}>
                                    {index > 0 && "+"}
                                    <span>{key}</span>
                                </React.Fragment>
                            ))}
                        </kbd>}
                    </Button>
                )}
            </PopoverTrigger>
            <PopoverContent
                align="center"
                sideOffset={0} // Removes the gap
                className="overflow-hidden rounded-b-2xl rounded-t-none border-t-0 m-0 top-0 p-0 w-[var(--radix-popover-trigger-width)]"
                hideCloseButton
            >
                {/* 📋 Search Results */}
                <div className="max-h-96 overflow-y-auto p-1">
                    {results.length > 0 ? (
                        results.map((item, index) => (
                            <button
                                key={index}
                                onClick={() => {
                                    item.onClick();
                                    setOpen(false);
                                    setQuery("");
                                }}
                                className="flex w-full items-center gap-3 rounded-md px-3 py-2 text-left text-sm hover:bg-accent hover:text-accent-foreground"
                            >
                                {item.icon && (
                                    <span className="text-muted-foreground">{item.icon}</span>
                                )}
                                <div>
                                    <div className="font-medium">{item.title}</div>
                                    {item.subtitle && (
                                        <div className="text-xs text-muted-foreground">
                                            {item.subtitle}
                                        </div>
                                    )}
                                </div>
                            </button>
                        ))
                    ) : (
                        <div className="px-3 py-6 text-center text-sm text-muted-foreground">
                            {query ? "No results found." : "Start typing to search..."}
                        </div>
                    )}
                </div>
            </PopoverContent>
        </Popover>
    );
}