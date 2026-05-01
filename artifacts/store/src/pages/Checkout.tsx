import { useGetCart, useGetPaymentSettings, useCreateOrder, getGetCartQueryKey } from "@workspace/api-client-react";
import { useState } from "react";
import { useLocation } from "wouter";
import { useQueryClient } from "@tanstack/react-query";
import { useAuth } from "@/lib/auth";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Separator } from "@/components/ui/separator";
import { Loader2 } from "lucide-react";

export default function Checkout() {
  const [, setLocation] = useLocation();
  const { data: cart, isLoading: isCartLoading } = useGetCart();
  const { data: paymentSettings, isLoading: isPaymentLoading } = useGetPaymentSettings();
  const { user, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const [paymentMethod, setPaymentMethod] = useState<string>("easypaisa");
  
  const [formData, setFormData] = useState({
    name: user?.name || "",
    email: user?.email || "",
    phone: user?.phone || "",
    street: user?.addresses?.[0]?.street || "",
    city: user?.addresses?.[0]?.city || "",
    province: user?.addresses?.[0]?.province || "",
    postalCode: user?.addresses?.[0]?.postalCode || "",
  });

  const { mutate: createOrder, isPending: isCreatingOrder } = useCreateOrder({
    mutation: {
      onSuccess: (order) => {
        queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() });
        toast({ title: "Order placed successfully" });
        setLocation(`/checkout/payment/${order.id}`);
      },
      onError: (err) => {
        toast({ title: "Failed to place order", description: err.message, variant: "destructive" });
      }
    }
  });

  if (isCartLoading || isPaymentLoading) {
    return <div className="flex h-[60vh] items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;
  }

  if (!cart?.items?.length) {
    setLocation("/cart");
    return null;
  }

  const activePaymentMethods = paymentSettings?.filter(p => p.isActive) || [];
  
  const selectedPaymentSetting = activePaymentMethods.find(p => p.type === paymentMethod);
  const codFee = paymentMethod === 'cod' && selectedPaymentSetting?.codFee ? selectedPaymentSetting.codFee : 0;
  const total = (cart.total || 0) + codFee;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cart?.items?.length) return;

    createOrder({
      data: {
        items: cart.items.map(item => ({
          productId: item.productId!,
          quantity: item.quantity || 1,
          size: item.size,
          color: item.color
        })),
        shippingAddress: {
          label: "Shipping",
          street: formData.street,
          city: formData.city,
          province: formData.province,
          postalCode: formData.postalCode,
        },
        paymentMethod: paymentMethod,
        couponCode: cart.couponCode,
        guestName: !isAuthenticated ? formData.name : undefined,
        guestEmail: !isAuthenticated ? formData.email : undefined,
        guestPhone: !isAuthenticated ? formData.phone : undefined,
      }
    });
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  return (
    <div className="container mx-auto px-4 py-12">
      <h1 className="font-serif text-3xl font-bold mb-8">Checkout</h1>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-12">
        <div className="lg:col-span-2 space-y-8">
          
          <div className="bg-card border rounded-lg p-6">
            <h2 className="font-serif text-xl font-bold mb-6">Contact Information</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name">Full Name</Label>
                <Input id="name" name="name" required value={formData.name} onChange={handleChange} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="email">Email Address</Label>
                <Input id="email" name="email" type="email" required value={formData.email} onChange={handleChange} />
              </div>
              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="phone">Phone Number</Label>
                <Input id="phone" name="phone" required value={formData.phone} onChange={handleChange} />
              </div>
            </div>
          </div>

          <div className="bg-card border rounded-lg p-6">
            <h2 className="font-serif text-xl font-bold mb-6">Shipping Address</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2 md:col-span-2">
                <Label htmlFor="street">Street Address</Label>
                <Input id="street" name="street" required value={formData.street} onChange={handleChange} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="city">City</Label>
                <Input id="city" name="city" required value={formData.city} onChange={handleChange} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="province">Province / State</Label>
                <Input id="province" name="province" required value={formData.province} onChange={handleChange} />
              </div>
              <div className="space-y-2">
                <Label htmlFor="postalCode">Postal Code</Label>
                <Input id="postalCode" name="postalCode" value={formData.postalCode} onChange={handleChange} />
              </div>
            </div>
          </div>

          <div className="bg-card border rounded-lg p-6">
            <h2 className="font-serif text-xl font-bold mb-6">Payment Method</h2>
            {activePaymentMethods.length > 0 ? (
              <RadioGroup value={paymentMethod} onValueChange={setPaymentMethod} className="space-y-3">
                {activePaymentMethods.map((method) => {
                  const isCOD = method.type === 'cod';
                  const isDisabled = isCOD && !method.codEnabled;
                  
                  if (isDisabled) return null;

                  return (
                    <div key={method.id} className="flex items-start space-x-3 border p-4 rounded-md">
                      <RadioGroupItem value={method.type!} id={`payment-${method.type}`} className="mt-1" />
                      <div className="grid gap-1.5 leading-none">
                        <label
                          htmlFor={`payment-${method.type}`}
                          className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 capitalize cursor-pointer"
                        >
                          {method.type?.replace('_', ' ')}
                        </label>
                        <p className="text-sm text-muted-foreground">
                          {isCOD && method.codFee 
                            ? `Pay cash upon delivery. Additional fee of Rs. ${method.codFee} applies.`
                            : `Pay via ${method.type?.replace('_', ' ')}.`}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </RadioGroup>
            ) : (
              <p className="text-destructive">No payment methods configured.</p>
            )}
          </div>
        </div>

        <div className="lg:col-span-1">
          <div className="bg-muted/50 rounded-lg p-6 sticky top-24">
            <h2 className="font-serif text-xl font-bold mb-6">Order Summary</h2>
            
            <div className="space-y-4 mb-6 max-h-[40vh] overflow-y-auto pr-2">
              {cart.items?.map((item) => (
                <div key={item.id} className="flex items-start gap-4">
                  <div className="relative w-16 h-20 bg-muted rounded overflow-hidden flex-shrink-0">
                    <img src={item.product?.images?.[0]} alt="" className="w-full h-full object-cover" />
                    <span className="absolute -top-2 -right-2 bg-foreground text-background text-[10px] w-5 h-5 rounded-full flex items-center justify-center font-bold z-10">
                      {item.quantity}
                    </span>
                  </div>
                  <div className="flex-1">
                    <h4 className="font-medium text-sm line-clamp-1">{item.product?.name}</h4>
                    {item.size && <div className="text-xs text-muted-foreground">Size: {item.size}</div>}
                    {item.color && <div className="text-xs text-muted-foreground">Color: {item.color}</div>}
                  </div>
                  <div className="text-sm font-medium">
                    Rs. {((item.price || 0) * (item.quantity || 1)).toLocaleString()}
                  </div>
                </div>
              ))}
            </div>

            <Separator className="mb-4" />

            <div className="space-y-3 text-sm mb-6">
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
              {codFee > 0 && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">COD Fee</span>
                  <span className="font-medium">Rs. {codFee.toLocaleString()}</span>
                </div>
              )}
              <Separator />
              <div className="flex justify-between text-lg font-bold">
                <span>Total</span>
                <span>Rs. {total.toLocaleString()}</span>
              </div>
            </div>

            <Button type="submit" className="w-full h-12 text-base" disabled={isCreatingOrder || !activePaymentMethods.length}>
              {isCreatingOrder ? <Loader2 className="h-5 w-5 animate-spin mr-2" /> : null}
              Place Order
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
}
