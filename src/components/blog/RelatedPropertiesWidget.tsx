import Image from "next/image";
import Link from "next/link";
import { Property } from "@/types/property";
import rawProperties from "@/data/all_properties.json";
import { FiArrowRight, FiCheckCircle, FiMapPin, FiShield } from "react-icons/fi";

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
    <div className="my-12 p-6 sm:p-8 rounded-3xl border border-slate-200/90 bg-linear-to-b from-slate-50/70 to-white shadow-xs">
      <div className="mb-7 flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-slate-200">
        <div>
          <span className="text-xs font-bold tracking-wider text-accent uppercase flex items-center gap-1.5">
            <FiShield className="w-3.5 h-3.5 text-accent" />
            Verified Corridor Inventory
          </span>
          <h3 className="text-xl sm:text-2xl font-extrabold text-slate-900 mt-1.5 tracking-tight">
            {title}
          </h3>
          <p className="text-xs sm:text-sm text-slate-600 mt-1">
            {subtitle}
          </p>
        </div>

        <Link
          href="/properties"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-primary hover:text-accent transition-colors shrink-0 group"
        >
          <span>Explore All 54+ Projects</span>
          <FiArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
        </Link>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        {matched.map((prop) => (
          <div
            key={prop.slug}
            className="flex flex-col rounded-2xl border border-slate-200 bg-white overflow-hidden shadow-xs hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group"
          >
            <div className="relative h-44 w-full overflow-hidden bg-slate-100">
              <Image
                src={prop.image || "/images/properties/default-prop.jpg"}
                alt={prop.name}
                fill
                sizes="(max-width: 640px) 100vw, 400px"
                className="object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-linear-to-t from-black/70 via-black/20 to-transparent" />
              
              {/* Price Tag */}
              <span className="absolute bottom-3 left-3 px-3 py-1 rounded-full text-xs font-bold bg-primary text-white shadow-xs border border-white/20">
                {prop.priceRangeLabel || (prop.priceLakh ? `₹${prop.priceLakh} L+` : "Price on Request")}
              </span>

              {/* RERA Verified Badge */}
              <span className="absolute top-3 right-3 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-600/90 text-white backdrop-blur-xs flex items-center gap-1">
                <FiCheckCircle className="w-3 h-3 text-white" />
                <span>RERA Verified</span>
              </span>
            </div>

            <div className="p-5 flex flex-col flex-1 justify-between gap-4">
              <div>
                <h4 className="font-extrabold text-base sm:text-lg text-slate-900 line-clamp-1 group-hover:text-accent transition-colors">
                  {prop.name}
                </h4>

                <div className="mt-1.5 flex items-center gap-1.5 text-xs text-slate-500 font-medium">
                  <FiMapPin className="w-3.5 h-3.5 text-accent shrink-0" />
                  <span className="truncate">{prop.locality}, {prop.city}</span>
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-1.5 text-xs">
                  <span className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 font-semibold">
                    {prop.configs}
                  </span>
                  <span className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 font-semibold truncate">
                    {prop.possession}
                  </span>
                </div>
              </div>

              <div className="pt-3.5 border-t border-slate-100 flex items-center justify-between gap-2">
                <span className="text-[11px] text-slate-400 font-medium truncate">
                  By {prop.builder?.name || "Reputed Builder"}
                </span>

                <Link
                  href={`/properties/${prop.slug}`}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-white bg-primary hover:bg-primary-hover px-3.5 py-2 rounded-xl transition-colors shadow-xs shrink-0 cursor-pointer"
                >
                  <span>View Project</span>
                  <FiArrowRight className="w-3 h-3 text-white" />
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
