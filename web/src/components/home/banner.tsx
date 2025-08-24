import { MeshGradient } from "@paper-design/shaders-react";
import { XIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useRef } from "react";

export function Banner() {
    const ref = useRef<HTMLDivElement | null>(null);
    return (
        <div ref={ref} className="relative w-full h-auto rounded-lg bg-primary overflow-hidden">
            <MeshGradient
                style={{ height: 200 }}
                distortion={0.29}
                swirl={0.53}
                offsetX={0}
                offsetY={0}
                scale={1}
                rotation={12}
                speed={0.44}
                colors={["hsl(167, 36%, 75%)", "hsl(126, 30%, 31%)"]}
            />
            <div className="absolute z-10 top-2 right-2">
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
                    className="rounded-full cursor-pointer text-white"
                    size={"icon"}>
                    <XIcon />
                </Button>
            </div>
            <div className="absolute z-10 text-white p-8 rounded-lg top-0 left-0">
                <h2 className="text-4xl mb-4">Welcome to <strong>Lexa</strong></h2>
                <p className="text-white text-sm max-w-lg">
                    Lexa redefines legal aid in Pakistan with 24/7 AI support for experts and
                    students. Get started now!
                </p>
            </div>
        </div>
    )
}