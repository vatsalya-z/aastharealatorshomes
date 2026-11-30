import Link from "next/link";
import { CORRIDOR_SILOS } from "@/lib/seo/internalLinks";
import { IconArrowRight, IconMapPin } from "@/components/Icons";

interface CorridorLinksProps {
  currentCorridor?: string;
  title?: string;
  subtitle?: string;
}

export function CorridorLinks({
  currentCorridor,
  title = "Explore Other Prime NCR Growth Corridors",
  subtitle = "Discover verified residential properties, upcoming metro links, and developer delivery records across key regions.",
}: CorridorLinksProps) {
  const filtered = CORRIDOR_SILOS.filter((c) => c.queryParam !== currentCorridor);

  return (
    <section aria-label="NCR Real Estate Corridors" className="mt-14 pt-10 border-t border-border">
      <div className="mb-6">
        <span className="text-xs font-semibold tracking-widest text-accent uppercase">
          Regional Growth Corridors
        </span>
        <h3 className="mt-1 text-xl sm:text-2xl font-extrabold text-foreground">
          {title}
        </h3>
        <p className="mt-1 text-xs sm:text-sm text-muted-foreground max-w-2xl">
          {subtitle}
        </p>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4">
        {filtered.map((silo) => (
          <Link
            key={silo.id}
            href={`/locations/${silo.slug}`}
            className="group flex flex-col justify-between rounded-xl sm:rounded-2xl border border-border bg-surface p-3 sm:p-4 shadow-xs hover:border-primary/40 hover:-translate-y-1 transition-all duration-200"
          >
            <div>
              <div className="flex items-center gap-1 sm:gap-1.5 text-[11px] sm:text-xs font-bold text-primary">
                <IconMapPin className="h-3.5 w-3.5 shrink-0" />
                <span className="line-clamp-1">{silo.name}</span>
              </div>
              <p className="mt-1.5 sm:mt-2 text-[10px] sm:text-xs text-muted-foreground line-clamp-2 leading-relaxed">
                {silo.description}
              </p>
            </div>

            <div className="mt-2.5 sm:mt-4 flex items-center justify-between text-[10px] sm:text-[11px] font-semibold text-primary pt-1.5 sm:pt-2 border-t border-border">
              <span>View Properties</span>
              <IconArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-1 shrink-0" />
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}
