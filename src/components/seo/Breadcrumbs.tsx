import Link from "next/link";
import { IconChevronRight } from "@/components/Icons";
import { getBreadcrumbSchema } from "@/lib/seo/schema";

export interface BreadcrumbCrumb {
  name: string;
  url: string;
}

interface BreadcrumbsProps {
  items: BreadcrumbCrumb[];
  className?: string;
}

export function Breadcrumbs({ items, className = "" }: BreadcrumbsProps) {
  const hasHome =
    items.length > 0 &&
    (items[0].url === "/" || items[0].name.trim().toLowerCase() === "home");
  const allItems = hasHome ? items : [{ name: "Home", url: "/" }, ...items];
  const schema = getBreadcrumbSchema(allItems);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />
      <nav aria-label="Breadcrumb" className={`text-xs ${className}`}>
        <ol className="flex flex-wrap items-center gap-1.5 font-medium text-muted-foreground">
          {allItems.map((item, index) => {
            const isLast = index === allItems.length - 1;

            return (
              <li key={item.url} className="flex items-center gap-1.5">
                {index > 0 && (
                  <IconChevronRight className="h-3 w-3 shrink-0 text-muted-foreground/50" />
                )}
                {isLast ? (
                  <span
                    aria-current="page"
                    className="font-bold text-foreground truncate max-w-[220px] sm:max-w-none"
                  >
                    {item.name}
                  </span>
                ) : (
                  <Link
                    href={item.url}
                    className="hover:text-primary transition-colors hover:underline"
                  >
                    {item.name}
                  </Link>
                )}
              </li>
            );
          })}
        </ol>
      </nav>
    </>
  );
}
