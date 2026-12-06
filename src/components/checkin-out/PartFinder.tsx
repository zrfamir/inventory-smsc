import { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Search, MapPin, X } from "lucide-react";
import { useUnifiedInventoryData } from "@/hooks/useUnifiedInventoryData";
import { findParts, type PartMatch } from "@/services/partFinderService";

const STATUS: Record<PartMatch["status"], { label: string; cls: string }> = {
  available: { label: "In stock", cls: "bg-success/10 text-success border-success/30" },
  low: { label: "Low stock", cls: "bg-warning/10 text-warning border-warning/30" },
  out: { label: "Out of stock", cls: "bg-destructive/10 text-destructive border-destructive/30" },
};

export const PartFinder = () => {
  const { data, isLoading, error } = useUnifiedInventoryData();
  const [query, setQuery] = useState("");
  const results = useMemo(() => (query.trim().length >= 2 ? findParts(query, data) : []), [query, data]);

  return (
    <section aria-label="Part Finder" className="mb-lg space-y-md border-b border-border pb-lg min-w-0">
      <div>
        <h2 className="text-lg font-semibold text-foreground">Part Finder</h2>
      </div>
      <div className="relative">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Describe the part you need..."
          aria-label="Describe the part you need"
          className="pl-10 pr-10"
        />
        {query && (
          <Button type="button" variant="ghost" size="icon" onClick={() => setQuery("")} aria-label="Clear search" title="Clear search"
            className="absolute right-1 top-1/2 -translate-y-1/2 h-8 w-8 text-muted-foreground">
            <X className="h-4 w-4" />
          </Button>
        )}
      </div>

      {error && <p role="alert" className="text-sm text-destructive">Inventory could not be loaded.</p>}
      {isLoading && <p role="status" className="text-sm text-muted-foreground">Loading inventory…</p>}
      {!isLoading && !error && query.trim().length >= 2 && (
        results.length === 0 ? (
          <p className="text-sm text-muted-foreground">No matching parts found. Try different words or a part number.</p>
        ) : (
          <div className="space-y-sm max-h-[420px] overflow-y-auto pr-1">
            {results.map((r) => (
              <article key={r.key} aria-label={`${r.itemId} ${r.name}`} className="rounded-lg border border-border bg-muted/30 p-md space-y-1 break-words">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="font-mono text-xs text-muted-foreground">{r.itemId}</span>
                  <span className="font-medium text-foreground">{r.name}</span>
                  {r.partNumber && r.partNumber !== "N/A" && (
                    <span className="font-mono text-xs text-muted-foreground">{r.partNumber}</span>
                  )}
                  <Badge variant="outline" className={`ml-auto ${STATUS[r.status].cls}`}>
                    {STATUS[r.status].label} · {r.totalQuantity}
                  </Badge>
                </div>
                <p className="text-sm text-muted-foreground">{r.explanation}</p>
                {r.locations.some((l) => l.quantity > 0) && (
                  <div className="flex flex-wrap gap-1 pt-1">
                    {r.locations.filter((l) => l.quantity > 0).map((l, i) => (
                      <span key={i} className="inline-flex items-center gap-1 text-xs rounded bg-background px-2 py-0.5 border border-border">
                        <MapPin className="h-3 w-3 text-primary" />
                        {l.location}{l.subLocation ? ` · ${l.subLocation}` : ""} — {l.quantity}
                      </span>
                    ))}
                  </div>
                )}
              </article>
            ))}
          </div>
        )
      )}
    </section>
  );
};
