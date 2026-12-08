import { cn, withBasePath } from "@/lib/utils";
import Image from "next/image";

interface LogoMarkProps {
  className?: string;
  showWordmark?: boolean;
}

export function LogoMark({ className, showWordmark = true }: LogoMarkProps) {
  return (
    <div className={cn("flex items-center gap-2.5", className)}>
      <span className="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-white p-1 dark:shadow-card">
        <Image
          src={withBasePath("/images/logo1.png")}
          alt="Car-CRM-ERP logo"
          width={32}
          height={32}
          className="h-full w-full object-contain"
          priority
        />
      </span>
      {showWordmark && (
        <div className="min-w-0">
          <p className="truncate text-[15px] font-bold leading-none text-foreground">
            Car-CRM-ERP
          </p>
          <p className="mt-1 truncate text-2xs font-semibold uppercase tracking-[0.18em] text-muted-foreground">
            Car ERP &amp; CRM
          </p>
        </div>
      )}
    </div>
  );
}
