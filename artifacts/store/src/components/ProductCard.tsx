import { Link } from "wouter";
import { Heart, ShoppingBag } from "lucide-react";
import { Product } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { StarRating } from "@/components/StarRating";
import { useAddToCart } from "@/hooks/use-cart";
import { useToggleWishlist } from "@/hooks/use-wishlist";

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const { addToCart, isAdding } = useAddToCart();
  const { toggleWishlist, isInWishlist } = useToggleWishlist(product.id);

  const defaultImage = product.images?.[0] || "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=800&q=80";

  return (
    <div className="group relative flex flex-col gap-3 rounded-lg border border-transparent hover:border-border bg-card p-3 transition-all duration-300 hover:shadow-lg">
      <div className="relative aspect-[3/4] w-full overflow-hidden rounded-md bg-muted">
        <Link href={`/product/${product.id}`}>
          <img
            src={defaultImage}
            alt={product.name}
            className="h-full w-full object-cover object-center transition-transform duration-500 group-hover:scale-105"
            loading="lazy"
          />
        </Link>
        
        {/* Badges */}
        <div className="absolute left-2 top-2 flex flex-col gap-2">
          {product.isOnSale && (
            <Badge variant="destructive" className="font-semibold shadow-sm">
              SALE
            </Badge>
          )}
          {product.isFeatured && (
            <Badge variant="secondary" className="bg-background/90 text-foreground shadow-sm backdrop-blur-sm">
              FEATURED
            </Badge>
          )}
        </div>

        {/* Quick actions */}
        <div className="absolute right-2 top-2 flex flex-col gap-2 opacity-0 transition-opacity duration-300 group-hover:opacity-100">
          <Button
            variant="secondary"
            size="icon"
            className={`h-8 w-8 rounded-full bg-background/90 shadow-sm backdrop-blur-sm hover:bg-background ${
              isInWishlist ? "text-primary" : "text-foreground"
            }`}
            onClick={(e) => {
              e.preventDefault();
              toggleWishlist();
            }}
          >
            <Heart className={`h-4 w-4 ${isInWishlist ? "fill-current" : ""}`} />
            <span className="sr-only">Add to wishlist</span>
          </Button>
        </div>
      </div>

      <div className="flex flex-1 flex-col gap-1">
        <div className="flex items-start justify-between gap-2">
          <div className="flex flex-col gap-1">
            <Link
              href={`/product/${product.id}`}
              className="font-serif text-base font-medium line-clamp-1 hover:text-primary transition-colors"
            >
              {product.name}
            </Link>
            <p className="text-xs text-muted-foreground line-clamp-1">{product.category?.name || "Clothing"}</p>
          </div>
          <div className="flex flex-col items-end gap-1">
            {product.isOnSale && product.salePrice ? (
              <>
                <span className="font-medium text-destructive">Rs. {product.salePrice.toLocaleString()}</span>
                <span className="text-xs text-muted-foreground line-through">Rs. {product.price?.toLocaleString()}</span>
              </>
            ) : (
              <span className="font-medium">Rs. {product.price?.toLocaleString()}</span>
            )}
          </div>
        </div>
        
        <div className="mt-auto pt-2 flex items-center justify-between">
          <StarRating rating={product.avgRating || 0} count={product.reviewCount} size={14} />
          
          <Button 
            variant="ghost" 
            size="sm" 
            className="h-8 px-2 text-xs hover:bg-primary hover:text-primary-foreground"
            disabled={product.stock === 0 || isAdding}
            onClick={() => {
              addToCart({
                productId: product.id!,
                quantity: 1,
              });
            }}
          >
            <ShoppingBag className="h-4 w-4 mr-1" />
            {product.stock === 0 ? "Out of Stock" : "Add"}
          </Button>
        </div>
      </div>
    </div>
  );
}
