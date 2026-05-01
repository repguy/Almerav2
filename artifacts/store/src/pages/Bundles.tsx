import { useGetBundles } from "@workspace/api-client-react";
import { Link } from "wouter";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Bundles() {
  const { data: bundles, isLoading } = useGetBundles();

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="mb-12 text-center max-w-2xl mx-auto">
        <h1 className="font-serif text-4xl font-bold mb-4">Curated Bundles</h1>
        <p className="text-muted-foreground">
          Perfect pairings designed to complement each other. Save more when you buy them together.
        </p>
      </div>

      {isLoading ? (
        <div className="flex h-64 items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : bundles && bundles.length > 0 ? (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {bundles.map((bundle) => (
            <div key={bundle.id} className="bg-card border rounded-lg overflow-hidden flex flex-col md:flex-row group">
              <div className="md:w-2/5 relative overflow-hidden bg-muted aspect-square md:aspect-auto">
                <img 
                  src={bundle.image || "https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=800&q=80"} 
                  alt={bundle.name}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              </div>
              <div className="p-6 md:p-8 md:w-3/5 flex flex-col">
                <div className="mb-2 text-sm font-bold text-primary uppercase tracking-wider">Bundle Deal</div>
                <h2 className="font-serif text-2xl font-bold mb-2">{bundle.name}</h2>
                <div className="text-xl font-bold mb-4">Rs. {bundle.bundlePrice?.toLocaleString()}</div>
                <p className="text-muted-foreground mb-6 line-clamp-3">
                  {bundle.description}
                </p>
                
                <div className="mb-6 space-y-2">
                  <h3 className="font-medium text-sm">Includes:</h3>
                  <ul className="list-disc pl-5 text-sm text-muted-foreground">
                    {bundle.products?.map(p => (
                      <li key={p.id}>
                        <Link href={`/product/${p.id}`} className="hover:text-primary transition-colors">
                          {p.name}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
                
                <div className="mt-auto pt-4 flex gap-4">
                  <Button className="w-full">Add Bundle to Cart</Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-20 bg-muted/30 rounded-lg">
          <h2 className="font-serif text-2xl font-bold mb-2">No bundles available</h2>
          <p className="text-muted-foreground mb-6">We are curating new bundles. Please check back later.</p>
          <Link href="/shop">
            <Button>Shop All Products</Button>
          </Link>
        </div>
      )}
    </div>
  );
}
