import { Card, CardContent } from "@/components/ui/card";
import { AlertCircle } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen af-page-bg w-full flex items-center justify-center p-4 relative overflow-hidden font-sans">
      <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-red-100/20 blur-[130px] rounded-full -translate-y-1/2 translate-x-1/2 pointer-events-none" />

      <Card className="w-full max-w-md relative z-10 p-8 sm:p-12 animate-in fade-in zoom-in-95 duration-700">
        <CardContent className="flex flex-col items-center">
          <div className="w-20 h-20 rounded-2xl bg-white shadow-premium border border-black/5 flex items-center justify-center mb-8 rotate-3">
            <AlertCircle className="h-10 w-10 text-neutral-900" strokeWidth={1.5} />
          </div>

          <div className="text-center space-y-4">
            <h1 className="text-4xl font-black tracking-tighter text-neutral-900">404</h1>
            <p className="text-stone-500 font-bold uppercase tracking-widest text-[10px]">Page Not Found</p>

            <p className="text-stone-400 font-medium text-sm max-w-[240px] mx-auto pt-2">
              The kitchen aisle you're looking for seems to have vanished.
            </p>
          </div>

          <button
            onClick={() => window.location.href = '/'}
            className="w-full mt-10 py-4 bg-neutral-900 text-white rounded-2xl font-black text-xs uppercase tracking-[0.2em] hover:bg-black transition-all shadow-xl hover:shadow-black/10 transform hover:scale-[1.02] active:scale-[0.98]"
          >
            Back to Kitchen
          </button>
        </CardContent>
      </Card>
    </div>
  );
}
