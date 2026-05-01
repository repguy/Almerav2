import { Link } from "wouter";
import { Trash2, ArrowRight, Minus, Plus, ShoppingBag } from "lucide-react";
import { useGetCart, useUpdateCartItem, useRemoveCartItem, useValidateCoupon, getGetCartQueryKey } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { Separator } from "@/components/ui/separator";

export default function Cart() {
  const { data: cart, isLoading } = useGetCart();
  const queryClient = useQueryClient();
  const { toast } = useToast();
  
  const [couponCode, setCouponCode] = useState(cart?.couponCode || "");

  const { mutate: updateItem, isPending: isUpdating } = useUpdateCartItem({
    mutation: {
      onSuccess: () => queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() })
    }
  });

  const { mutate: removeItem, isPending: isRemoving } = useRemoveCartItem({
    mutation: {
      onSuccess: () => queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() })
    }
  });

  const { mutate: validateCoupon, isPending: isValidatingCoupon } = useValidateCoupon({
    mutation: {
      onSuccess: (data) => {
        if (data.valid) {
          toast({ title: "Coupon applied successfully" });
          queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() });
        } else {
          toast({ title: data.message || "Invalid coupon", variant: "destructive" });
        }
      }
    }
  });

  const handleUpdateQuantity = (itemId: string, newQuantity: number) => {
    if (newQuantity < 1) return;
    updateItem({ id: itemId, data: { quantity: newQuantity } });
  };

  const handleRemove = (itemId: string) => {
    removeItem({ id: itemId });
  };

  const handleApplyCoupon = () => {
    if (!couponCode.trim()) return;
    if (cart?.subtotal === undefined) return;
    validateCoupon({ data: { code: couponCode, orderTotal: cart.subtotal } });
  };

  if (isLoading) {
    return <div className="container mx-auto px-4 py-20 flex justify-center">Loading cart...</div>;
  }

  const items = cart?.items || [];

  if (items.length === 0) {
    return (
      <div className="container mx-auto px-4 py-20 text-center flex flex-col items-center">
        <div className="h-20 w-20 bg-muted rounded-full flex items-center justify-center mb-6">
          <ShoppingBag className="h-10 w-10 text-muted-foreground" />
        </div>
        <h1 className="font-serif text-3xl font-bold mb-4">Your Cart is Empty</h1>
        <p className="text-muted-foreground mb-8">Looks like you haven't added anything to your cart yet.</p>
        <Link href="/shop">
          <Button size="lg">Continue Shopping</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12">
      <h1 className="font-serif text-3xl md:text-4xl font-bold mb-8">Shopping Cart</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        <div className="lg:col-span-2">
          <div className="hidden sm:grid grid-cols-12 gap-4 pb-4 border-b text-sm font-medium text-muted-foreground uppercase tracking-wider">
            <div className="col-span-6">Product</div>
            <div className="col-span-3 text-center">Quantity</div>
            <div className="col-span-2 text-right">Total</div>
            <div className="col-span-1"></div>
          </div>

          <div className="divide-y">
            {items.map((item) => (
              <div key={item.id} className="py-6 grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
                <div className="col-span-1 sm:col-span-6 flex gap-4">
                  <div className="w-20 sm:w-24 aspect-[3/4] bg-muted rounded-md overflow-hidden flex-shrink-0">
                    <img 
                      src={item.product?.images?.[0] || "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=800&q=80"} 
                      alt={item.product?.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex flex-col justify-center">
                    <Link href={`/product/${item.productId}`} className="font-serif font-bold text-lg hover:text-primary transition-colors">
                      {item.product?.name}
                    </Link>
                    <div className="text-sm text-muted-foreground mt-1 space-y-1">
                      {item.size && <div>Size: {item.size}</div>}
                      {item.color && <div>Color: {item.color}</div>}
                    </div>
                    <div className="text-sm font-medium mt-2 sm:hidden">
                      Rs. {(item.price || 0).toLocaleString()} x {item.quantity}
                    </div>
                  </div>
                </div>

                <div className="col-span-1 sm:col-span-3 flex justify-start sm:justify-center">
                  <div className="flex items-center border border-input rounded-md h-10">
                    <button 
                      className="w-8 h-full flex items-center justify-center hover:bg-muted text-muted-foreground transition-colors disabled:opacity-50"
                      onClick={() => handleUpdateQuantity(item.id!, (item.quantity || 1) - 1)}
                      disabled={isUpdating || item.quantity === 1}
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <div className="w-10 text-center text-sm font-medium">
                      {item.quantity}
                    </div>
                    <button 
                      className="w-8 h-full flex items-center justify-center hover:bg-muted text-muted-foreground transition-colors disabled:opacity-50"
                      onClick={() => handleUpdateQuantity(item.id!, (item.quantity || 1) + 1)}
                      disabled={isUpdating || (item.product?.stock !== undefined && (item.quantity || 1) >= item.product.stock)}
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>
                </div>

                <div className="col-span-1 sm:col-span-2 text-left sm:text-right font-medium">
                  Rs. {((item.price || 0) * (item.quantity || 1)).toLocaleString()}
                </div>

                <div className="col-span-1 text-right sm:text-center mt-2 sm:mt-0">
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="text-muted-foreground hover:text-destructive h-8 w-8"
                    onClick={() => handleRemove(item.id!)}
                    disabled={isRemoving}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-1">
          <div className="bg-muted/50 rounded-lg p-6 sticky top-24">
            <h2 className="font-serif text-xl font-bold mb-6">Order Summary</h2>
            
            <div className="space-y-4 text-sm mb-6">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Subtotal</span>
                <span className="font-medium">Rs. {cart.subtotal?.toLocaleString()}</span>
              </div>
              {cart.discount ? (
                <div className="flex justify-between text-primary">
                  <span>Discount</span>
                  <span className="font-medium">-Rs. {cart.discount.toLocaleString()}</span>
                </div>
              ) : null}
              <div className="flex justify-between">
                <span className="text-muted-foreground">Shipping</span>
                <span className="font-medium">Calculated at checkout</span>
              </div>
              <Separator />
              <div className="flex justify-between text-base font-bold">
                <span>Total</span>
                <span>Rs. {cart.total?.toLocaleString()}</span>
              </div>
            </div>

            <div className="mb-6">
              <div className="flex gap-2">
                <Input 
                  placeholder="Coupon code" 
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value)}
                  className="bg-background"
                />
                <Button 
                  variant="secondary" 
                  onClick={handleApplyCoupon}
                  disabled={isValidatingCoupon || !couponCode.trim()}
                >
                  Apply
                </Button>
              </div>
            </div>

            <Link href="/checkout" className="block w-full">
              <Button className="w-full h-12 text-base" size="lg">
                Proceed to Checkout <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
