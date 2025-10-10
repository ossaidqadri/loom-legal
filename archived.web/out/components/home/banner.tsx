import { XIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { GradientText } from "@/components/ui/shadcn-io/gradient-text";
import { useRef } from "react";

export function Banner() {
    const ref = useRef<HTMLDivElement | null>(null);
    return (
        <div ref={ref} className="relative w-full h-auto rounded-lg bg-white overflow-hidden border border-neutral-300" style={{ height: '200px' }}>
            {/* Ethereal background blur effects matching landing page */}
            <div className="pointer-events-none absolute inset-0 z-0">
                <figure className="absolute top-0 left-1/2 w-full h-full -translate-x-1/2 rounded-full bg-teal-500/20 blur-[150px]" />
            </div>
            
            {/* Subtle accent blurs for ethereal depth */}
            <figure className="pointer-events-none absolute left-[5%] top-[20%] z-10 aspect-square w-[200px] rounded-full bg-cyan-400/30 blur-[100px]" />
            <figure className="pointer-events-none absolute right-[5%] bottom-[20%] z-10 aspect-square w-[180px] rounded-full bg-teal-400/25 blur-[80px]" />
            
            {/* Bottom area ethereal blur */}
            <figure className="pointer-events-none absolute left-1/2 bottom-0 z-10 w-[85%] h-[150px] -translate-x-1/2 rounded-full bg-teal-600/15 blur-[120px]" />
            <div className="absolute z-20 top-2 right-2">
                <Button
                    onClick={() => {
                        let expires = "";
                        const days = 15;
                        const date = new Date();
                        date.setTime(date.getTime() + days * 24 * 60 * 60 * 1000);
                        expires = "; expires=" + date.toUTCString();
                        document.cookie = 'lx.popups.0152.cl' + "=" + (1 || "") + expires + "; path=/";
                        ref?.current?.classList?.add('hidden');
                    }}
                    variant="ghost"
                    className="rounded-full cursor-pointer text-neutral-600 hover:text-neutral-900"
                    size={"icon"}>
                    <XIcon />
                </Button>
            </div>
            <div className="absolute z-20 p-8 rounded-lg top-0 left-0">
                <h2 className="text-4xl mb-4 font-medium">
                    <GradientText 
                        text="Welcome to Lexa" 
                        gradient="linear-gradient(90deg, #064e3b 0%, #0c4a6e 30%, #0891b2 50%, #0c4a6e 70%, #064e3b 100%)"
                    />
                </h2>
                <p className="text-neutral-900 text-sm max-w-lg leading-relaxed">
                    Lexa redefines legal aid in Pakistan with 24/7 AI support for experts and
                    students. Get started now!
                </p>
            </div>
        </div>
    )
}