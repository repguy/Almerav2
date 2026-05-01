import { useGetSaleProducts } from "@workspace/api-client-react";
import { ProductCard } from "@/components/ProductCard";
import { Loader2 } from "lucide-react";

export default function Sale() {
  const { data: products, isLoading } = useGetSaleProducts();

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="mb-12 text-center max-w-2xl mx-auto">
        <h1 className="font-serif text-4xl font-bold mb-4 text-destructive">Summer Sale</h1>
        <p className="text-muted-foreground">
          Discover our beautiful, handcrafted pieces at special prices. Up to 50% off on selected items.
        </p>
      </div>

      {isLoading ? (
        <div className="flex h-64 items-center justify-center">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : products && products.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      ) : (
        <div className="text-center py-20 bg-muted/30 rounded-lg">
          <h2 className="font-serif text-2xl font-bold mb-2">No active sales right now</h2>
          <p className="text-muted-foreground">Check back later for new offers and discounts.</p>
        </div>
      )}
    </div>
  );
}
