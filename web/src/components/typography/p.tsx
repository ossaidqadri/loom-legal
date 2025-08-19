import type { ReactNode } from "react";

export default function P({ children }: { children: ReactNode[] | ReactNode }) {
    return (
        <p className="leading-7 [&:not(:first-child)]:mt-6">
            {children}
        </p>

    )
}