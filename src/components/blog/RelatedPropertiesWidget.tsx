import Image from "next/image";
import Link from "next/link";
import { Property } from "@/types/property";
import rawProperties from "@/data/all_properties.json";
import { IconArrowRight, IconBuilding, IconMapPin } from "@/components/Icons";

const ALL_PROPERTIES = rawProperties as unknown as Property[];

interface RelatedPropertiesWidgetProps {
  propertySlugs: string[];
  title?: string;
  subtitle?: string;
}

export function RelatedPropertiesWidget({
  propertySlugs,
  title = "Featured Projects Mentioned in This Guide",
  subtitle = "RERA-registered residential developments referenced in this analysis:",
}: RelatedPropertiesWidgetProps) {
  if (!propertySlugs || propertySlugs.length === 0) return null;

  const matched = ALL_PROPERTIES.filter((p) => propertySlugs.includes(p.slug)).slice(0, 4);

  if (matched.length === 0) return null;

  return (
    <div className="my-10 p-6 sm:p-7 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-xs">
      <div className="mb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <span className="text-xs font-bold tracking-wider text-accent uppercase">
            Market Inventory
          </span>
          <h3 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white mt-1">
            {title}
          </h3>
          <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1">
            {subtitle}
          </p>
        </div>

        <Link
          href="/properties"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-primary hover:text-primary-dark dark:text-accent dark:hover:text-accent-gold transition-colors shrink-0"
        >
          <span>Explore All 54+ Projects</span>
          <IconArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {matched.map((prop) => (
          <div
            key={prop.slug}
            className="flex flex-col rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 overflow-hidden shadow-xs hover:shadow-md transition-all group"
          >
            <div className="relative h-40 w-full overflow-hidden bg-slate-100 dark:bg-slate-800">
              <Image
                src={prop.image || "/images/properties/default-prop.jpg"}
                alt={prop.name}
                fill
                sizes="(max-width: 640px) 100vw, 300px"
                className="object-cover group-hover:scale-105 transition-transform duration-300"
              />
              <div className="absolute inset-0 bg-linear-to-t from-black/60 via-transparent to-transparent" />
              <span className="absolute bottom-2 left-2.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-primary/90 text-white">
                {prop.priceRangeLabel || (prop.priceLakh ? `₹${prop.priceLakh} L+` : "Price on Request")}
              </span>
            </div>

            <div className="p-4 flex flex-col flex-1 justify-between">
              <div>
                <h4 className="font-bold text-base text-slate-900 dark:text-white line-clamp-1 group-hover:text-accent transition-colors">
                  {prop.name}
                </h4>
                <div className="mt-1 flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                  <IconBuilding className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{prop.builder?.name || "Reputed Builder"}</span>
                </div>
                <div className="mt-1 flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                  <IconMapPin className="w-3.5 h-3.5 shrink-0 text-accent" />
                  <span className="truncate">{prop.locality}, {prop.city}</span>
                </div>

                <div className="mt-3 flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
                  <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 font-medium">
                    {prop.configs}
                  </span>
                  <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 font-medium truncate">
                    {prop.possession}
                  </span>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                <span className="text-[11px] text-slate-400 truncate">
                  RERA: {prop.reraId || "Verified"}
                </span>
                <Link
                  href={`/properties/${prop.slug}`}
                  className="inline-flex items-center gap-1 text-xs font-bold text-white bg-primary hover:bg-primary-dark px-3 py-1.5 rounded-lg transition-colors shadow-xs"
                >
                  <span>Details</span>
                  <IconArrowRight className="w-3 h-3" />
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
