import { Loader2 } from "lucide-react";

export default function Loading() {
    return (
        <div className="fixed inset-0 bg-background/80 backdrop-blur-sm z-[9999] flex items-center justify-center animate-in fade-in duration-300">
            <div className="flex flex-col items-center gap-4">
                <div className="w-12 h-12 bg-primary rounded flex items-center justify-center shadow-lg animate-pulse">
                    <span className="text-primary-foreground font-black text-2xl">B</span>
                </div>
                <div className="flex items-center gap-2 text-primary font-bold tracking-tighter">
                    <Loader2 className="w-5 h-5 animate-spin" />
                    <span>CONNECTING SECURELY...</span>
                </div>
            </div>
        </div>
    );
}
