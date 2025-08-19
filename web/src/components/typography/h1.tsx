import type { ReactNode } from "react";

export default function H1({ children }: { children: ReactNode[] | ReactNode }) {
    return (
        <h1 className="scroll-m-20 text-center text-4xl font-extrabold tracking-tight text-balance">
            {children}
        </h1>

    )
}