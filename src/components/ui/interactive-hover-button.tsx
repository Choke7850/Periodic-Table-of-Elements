import { ArrowRight } from "lucide-react"
import { cn } from "../../lib/utils"

export function InteractiveHoverButton({
  children,
  className,
  ...props
}: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      className={cn(
        "group bg-zinc-300/60 dark:bg-zinc-950/60 backdrop-blur-md relative w-auto cursor-pointer overflow-hidden rounded-full border border-zinc-400/20 dark:border-zinc-700/50 p-2 px-6 text-center font-semibold transition-colors hover:bg-zinc-400/20 dark:hover:bg-zinc-700/40",
        className
      )}
      {...props}
    >
      <div className="flex items-center gap-2">
        <div className="bg-zinc-900 dark:bg-zinc-50 h-2 w-2 rounded-full transition-all duration-300 group-hover:scale-[100.8]"></div>
        <span className="inline-block transition-all duration-300 group-hover:translate-x-12 group-hover:opacity-0">
          {children}
        </span>
      </div>
      <div className="text-zinc-50 dark:text-zinc-900 absolute top-0 z-10 flex h-full w-full translate-x-12 items-center justify-center gap-2 opacity-0 transition-all duration-300 group-hover:-translate-x-5 group-hover:opacity-100">
        <span>{children}</span>
        <ArrowRight className="w-4 h-4" />
      </div>
    </button>
  )
}
