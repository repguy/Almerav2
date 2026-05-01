import { Link } from "wouter";
import { useAuth } from "@/lib/auth";
import { useGetWishlist, getGetWishlistQueryKey } from "@workspace/api-client-react";
import { ProductCard } from "@/components/ProductCard";
import { Button } from "@/components/ui/button";
import { Heart, Loader2 } from "lucide-react";

export default function Wishlist() {
  const { isAuthenticated } = useAuth();
  const { data: wishlist, isLoading } = useGetWishlist({
    query: { enabled: isAuthenticated, queryKey: getGetWishlistQueryKey() }
  });

  if (!isAuthenticated) {
    return (
      <div className="container mx-auto px-4 py-20 text-center max-w-md">
        <div className="w-20 h-20 bg-muted rounded-full flex items-center justify-center mx-auto mb-6">
          <Heart className="h-10 w-10 text-muted-foreground" />
        </div>
        <h1 className="font-serif text-3xl font-bold mb-4">Your Wishlist</h1>
        <p className="text-muted-foreground mb-8">Please login to view and manage your saved items.</p>
        <Link href="/login">
          <Button className="w-full">Login</Button>
        </Link>
      </div>
    );
  }

  if (isLoading) {
    return <div className="flex h-[60vh] items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;
  }

  const products = wishlist?.products || [];

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="mb-8">
        <h1 className="font-serif text-3xl font-bold mb-4">My Wishlist</h1>
        <p className="text-muted-foreground">
          {products.length} {products.length === 1 ? 'item' : 'items'} saved
        </p>
      </div>

      {products.length === 0 ? (
        <div className="text-center py-20 bg-card border rounded-lg">
          <Heart className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
          <h2 className="text-xl font-bold mb-2">Your wishlist is empty</h2>
          <p className="text-muted-foreground mb-6">Save your favorite items here to find them easily later.</p>
          <Link href="/shop">
            <Button>Discover Products</Button>
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {products.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}
    </div>
  );
}
