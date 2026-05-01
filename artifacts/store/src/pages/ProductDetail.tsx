import { useParams, Link } from "wouter";
import { useState } from "react";
import { useGetProduct, useGetProductReviews, useCreateReview, getGetProductReviewsQueryKey } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Heart, ShoppingBag, Truck, ArrowLeft, Loader2, Star } from "lucide-react";
import { useAddToCart } from "@/hooks/use-cart";
import { useToggleWishlist } from "@/hooks/use-wishlist";
import { StarRating } from "@/components/StarRating";
import { Separator } from "@/components/ui/separator";
import { ProductCard } from "@/components/ProductCard";
import { useGetProducts } from "@workspace/api-client-react";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/lib/auth";

export default function ProductDetail() {
  const { id } = useParams<{ id: string }>();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { isAuthenticated } = useAuth();
  
  const { data: product, isLoading } = useGetProduct(id!, {
    query: { enabled: !!id, queryKey: ['product', id] }
  });

  const { data: reviews, isLoading: isLoadingReviews } = useGetProductReviews(id!, {
    query: { enabled: !!id, queryKey: getGetProductReviewsQueryKey(id!) }
  });

  const { data: relatedProductsData } = useGetProducts({
    category: product?.categoryId,
    limit: 4
  });

  const { mutate: createReview, isPending: isSubmittingReview } = useCreateReview(id!, {
    mutation: {
      onSuccess: () => {
        toast({ title: "Review submitted successfully" });
        setReviewText("");
        setRating(5);
        queryClient.invalidateQueries({ queryKey: getGetProductReviewsQueryKey(id!) });
      },
      onError: (err) => {
        toast({ title: "Failed to submit review", description: err.message, variant: "destructive" });
      }
    }
  });

  const { addToCart, isAdding } = useAddToCart();
  const { toggleWishlist, isInWishlist } = useToggleWishlist(id);

  const [selectedImage, setSelectedImage] = useState<string>("");
  const [selectedSize, setSelectedSize] = useState<string>("");
  const [selectedColor, setSelectedColor] = useState<string>("");
  const [quantity, setQuantity] = useState(1);

  // Review form state
  const [rating, setRating] = useState(5);
  const [reviewText, setReviewText] = useState("");

  const relatedProducts = relatedProductsData?.products?.filter(p => p.id !== id).slice(0, 4) || [];

  if (isLoading) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <h1 className="text-2xl font-bold">Product not found</h1>
        <Link href="/shop" className="mt-4 inline-flex items-center text-primary">
          <ArrowLeft className="mr-2 h-4 w-4" /> Back to Shop
        </Link>
      </div>
    );
  }

  const images = product.images?.length ? product.images : ["https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=800&q=80"];
  const currentImage = selectedImage || images[0];

  const handleAddToCart = () => {
    if (product.sizes?.length && !selectedSize) {
      toast({ title: "Please select a size", variant: "destructive" });
      return;
    }
    if (product.colors?.length && !selectedColor) {
      toast({ title: "Please select a color", variant: "destructive" });
      return;
    }

    addToCart({
      productId: product.id!,
      quantity,
      size: selectedSize,
      color: selectedColor
    });
  };

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isAuthenticated) {
      toast({ title: "Please login to leave a review", variant: "destructive" });
      return;
    }
    if (!reviewText.trim()) {
      toast({ title: "Review text is required", variant: "destructive" });
      return;
    }
    createReview({ data: { rating, text: reviewText } });
  };

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-6">
        <Link href="/shop" className="inline-flex items-center text-sm text-muted-foreground hover:text-primary">
          <ArrowLeft className="mr-2 h-4 w-4" /> Back to Shop
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-12 mb-16">
        {/* Images */}
        <div className="flex flex-col gap-4">
          <div className="aspect-[3/4] w-full overflow-hidden rounded-lg bg-muted">
            <img src={currentImage} alt={product.name} className="h-full w-full object-cover object-center" />
          </div>
          {images.length > 1 && (
            <div className="grid grid-cols-4 gap-4">
              {images.map((img, i) => (
                <button 
                  key={i} 
                  className={`aspect-square overflow-hidden rounded-md border-2 ${selectedImage === img ? 'border-primary' : 'border-transparent'}`}
                  onClick={() => setSelectedImage(img)}
                >
                  <img src={img} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Details */}
        <div className="flex flex-col">
          <div className="mb-2 text-sm text-muted-foreground uppercase tracking-wider">{product.category?.name || "Clothing"}</div>
          <h1 className="font-serif text-3xl md:text-4xl font-bold mb-4">{product.name}</h1>
          
          <div className="flex items-center gap-4 mb-6">
            <div className="flex items-baseline gap-2">
              {product.isOnSale && product.salePrice ? (
                <>
                  <span className="text-2xl font-bold text-destructive">Rs. {product.salePrice.toLocaleString()}</span>
                  <span className="text-lg text-muted-foreground line-through">Rs. {product.price?.toLocaleString()}</span>
                </>
              ) : (
                <span className="text-2xl font-bold">Rs. {product.price?.toLocaleString()}</span>
              )}
            </div>
            <div className="flex items-center border-l pl-4 border-border">
              <StarRating rating={product.avgRating || 0} count={product.reviewCount} />
            </div>
          </div>

          <p className="text-muted-foreground mb-8 leading-relaxed">
            {product.description || "A beautifully crafted piece for your everyday wardrobe."}
          </p>

          {/* Variants */}
          <div className="flex flex-col gap-6 mb-8">
            {product.colors && product.colors.length > 0 && (
              <div>
                <div className="flex justify-between mb-2">
                  <span className="font-medium text-sm">Color</span>
                  <span className="text-sm text-muted-foreground">{selectedColor || "Select color"}</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {product.colors.map(color => (
                    <button
                      key={color}
                      className={`px-4 py-2 border rounded-md text-sm ${selectedColor === color ? 'border-primary bg-primary text-primary-foreground' : 'border-input hover:border-primary/50'}`}
                      onClick={() => setSelectedColor(color)}
                    >
                      {color}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {product.sizes && product.sizes.length > 0 && (
              <div>
                <div className="flex justify-between mb-2">
                  <span className="font-medium text-sm">Size</span>
                  <span className="text-sm text-muted-foreground">{selectedSize || "Select size"}</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {product.sizes.map(size => (
                    <button
                      key={size}
                      className={`h-10 min-w-10 px-3 border rounded-md text-sm flex items-center justify-center ${selectedSize === size ? 'border-primary bg-primary text-primary-foreground' : 'border-input hover:border-primary/50'}`}
                      onClick={() => setSelectedSize(size)}
                    >
                      {size}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div>
              <span className="font-medium text-sm block mb-2">Quantity</span>
              <div className="flex items-center">
                <button 
                  className="w-10 h-10 border border-input rounded-l-md flex items-center justify-center hover:bg-muted"
                  onClick={() => setQuantity(q => Math.max(1, q - 1))}
                >
                  -
                </button>
                <div className="w-16 h-10 border-y border-input flex items-center justify-center text-sm font-medium">
                  {quantity}
                </div>
                <button 
                  className="w-10 h-10 border border-input rounded-r-md flex items-center justify-center hover:bg-muted"
                  onClick={() => setQuantity(q => q + 1)}
                  disabled={product.stock !== undefined && quantity >= product.stock}
                >
                  +
                </button>
                <span className="ml-4 text-sm text-muted-foreground">
                  {product.stock !== undefined ? `${product.stock} available` : "In stock"}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-4 mb-8">
            <Button 
              className="flex-1 h-12 text-base" 
              onClick={handleAddToCart}
              disabled={isAdding || product.stock === 0}
            >
              <ShoppingBag className="mr-2 h-5 w-5" /> 
              {product.stock === 0 ? "Out of Stock" : "Add to Cart"}
            </Button>
            <Button 
              variant="outline" 
              className={`h-12 px-6 ${isInWishlist ? 'border-primary text-primary hover:bg-primary/5' : ''}`}
              onClick={toggleWishlist}
            >
              <Heart className={`h-5 w-5 ${isInWishlist ? 'fill-current' : ''}`} />
            </Button>
          </div>

          <div className="bg-muted p-4 rounded-lg flex flex-col gap-3">
            <div className="flex items-center gap-3 text-sm">
              <Truck className="h-5 w-5 text-primary" />
              <span>Standard delivery in 3-5 business days</span>
            </div>
          </div>
        </div>
      </div>

      <Separator className="my-12" />

      {/* Reviews */}
      <div className="mb-16">
        <h2 className="font-serif text-2xl font-bold mb-8">Customer Reviews</h2>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
          <div className="md:col-span-1">
            <div className="flex flex-col items-center justify-center bg-muted p-8 rounded-lg text-center">
              <span className="text-5xl font-bold font-serif mb-2">{product.avgRating?.toFixed(1) || "0.0"}</span>
              <StarRating rating={product.avgRating || 0} size={24} className="mb-2" />
              <span className="text-sm text-muted-foreground">Based on {product.reviewCount || 0} reviews</span>
            </div>

            <div className="mt-8">
              <h3 className="font-bold mb-4">Write a review</h3>
              <form onSubmit={handleReviewSubmit} className="space-y-4">
                <div>
                  <div className="flex items-center gap-2 mb-2">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setRating(star)}
                        className="focus:outline-none"
                      >
                        <Star 
                          className={`h-6 w-6 ${star <= rating ? 'fill-primary text-primary' : 'text-muted-foreground/30'}`} 
                        />
                      </button>
                    ))}
                  </div>
                </div>
                <Textarea 
                  placeholder="Share your thoughts about this product..."
                  value={reviewText}
                  onChange={(e) => setReviewText(e.target.value)}
                  rows={4}
                />
                <Button type="submit" className="w-full" disabled={isSubmittingReview || !isAuthenticated}>
                  {isAuthenticated ? "Submit Review" : "Login to Review"}
                </Button>
              </form>
            </div>
          </div>

          <div className="md:col-span-2 space-y-6">
            {isLoadingReviews ? (
              <div className="flex justify-center py-8"><Loader2 className="h-6 w-6 animate-spin text-muted-foreground" /></div>
            ) : reviews && reviews.length > 0 ? (
              reviews.map((review) => (
                <div key={review.id} className="border-b pb-6 last:border-0">
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-bold">{review.customerName || "Customer"}</span>
                    <span className="text-sm text-muted-foreground">
                      {review.createdAt ? new Date(review.createdAt).toLocaleDateString() : ""}
                    </span>
                  </div>
                  <StarRating rating={review.rating || 0} className="mb-3" />
                  <p className="text-foreground/90">{review.text}</p>
                  
                  {review.adminReply && (
                    <div className="mt-4 bg-muted p-4 rounded-md text-sm">
                      <span className="font-bold block mb-1">Terracotta Team</span>
                      <p className="text-muted-foreground">{review.adminReply}</p>
                    </div>
                  )}
                </div>
              ))
            ) : (
              <div className="text-center py-12 text-muted-foreground">
                No reviews yet. Be the first to review this product!
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <div>
          <h2 className="font-serif text-2xl font-bold mb-6">You Might Also Like</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6">
            {relatedProducts.map(p => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
