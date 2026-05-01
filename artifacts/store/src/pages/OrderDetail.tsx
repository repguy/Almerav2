import { useParams, Link } from "wouter";
import { useGetOrder, getGetOrderQueryKey } from "@workspace/api-client-react";
import { format } from "date-fns";
import { ArrowLeft, CheckCircle2, Clock, Package, Truck, XCircle, FileImage, Loader2 } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

const STATUS_STEPS = [
  { id: 'pending', label: 'Placed', icon: Clock },
  { id: 'confirmed', label: 'Confirmed', icon: CheckCircle2 },
  { id: 'packed', label: 'Packed', icon: Package },
  { id: 'shipped', label: 'Shipped', icon: Truck },
  { id: 'delivered', label: 'Delivered', icon: CheckCircle2 },
];

export default function OrderDetail() {
  const { id } = useParams<{ id: string }>();
  const { data: order, isLoading } = useGetOrder(id!, {
    query: { enabled: !!id, queryKey: getGetOrderQueryKey(id!) }
  });

  if (isLoading) {
    return <div className="flex h-[60vh] items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;
  }

  if (!order) {
    return <div className="container mx-auto px-4 py-20 text-center">Order not found.</div>;
  }

  const currentStepIndex = STATUS_STEPS.findIndex(step => step.id === order.status);
  const isCancelled = order.status === 'cancelled' || order.status === 'rejected';

  return (
    <div className="container mx-auto px-4 py-12 max-w-4xl">
      <Link href="/orders" className="inline-flex items-center text-sm text-muted-foreground hover:text-primary mb-8">
        <ArrowLeft className="mr-2 h-4 w-4" /> Back to Orders
      </Link>

      <div className="flex flex-col md:flex-row md:items-center justify-between mb-8 gap-4">
        <div>
          <h1 className="font-serif text-3xl font-bold">Order #{order.id?.slice(0, 8).toUpperCase()}</h1>
          <p className="text-muted-foreground mt-1">
            Placed on {order.createdAt ? format(new Date(order.createdAt), 'PPP') : ''}
          </p>
        </div>
        <Badge variant={
          order.status === 'delivered' ? 'default' : 
          isCancelled ? 'destructive' : 
          'secondary'
        } className="w-fit text-base px-4 py-1 capitalize">
          {order.status}
        </Badge>
      </div>

      {/* Status Tracker */}
      <div className="bg-card border rounded-lg p-8 mb-8">
        <h2 className="font-bold mb-8">Order Status</h2>
        
        {isCancelled ? (
          <div className="flex items-center gap-3 text-destructive p-4 bg-destructive/10 rounded-md">
            <XCircle className="w-6 h-6" />
            <div>
              <p className="font-bold">Order {order.status === 'rejected' ? 'Rejected' : 'Cancelled'}</p>
              {order.rejectionReason && <p className="text-sm mt-1 text-destructive/80">Reason: {order.rejectionReason}</p>}
            </div>
          </div>
        ) : (
          <div className="relative">
            <div className="absolute top-1/2 left-0 w-full h-1 bg-muted -translate-y-1/2 rounded-full hidden sm:block"></div>
            <div 
              className="absolute top-1/2 left-0 h-1 bg-primary -translate-y-1/2 rounded-full hidden sm:block transition-all duration-500"
              style={{ width: `${Math.max(0, currentStepIndex) * (100 / (STATUS_STEPS.length - 1))}%` }}
            ></div>

            <div className="relative flex flex-col sm:flex-row justify-between gap-6 sm:gap-0">
              {STATUS_STEPS.map((step, index) => {
                const Icon = step.icon;
                const isCompleted = currentStepIndex >= index;
                const isCurrent = currentStepIndex === index;

                return (
                  <div key={step.id} className="flex sm:flex-col items-center gap-4 sm:gap-2">
                    <div className={`w-10 h-10 rounded-full flex items-center justify-center border-4 z-10 transition-colors duration-300 ${
                      isCompleted ? 'bg-primary border-primary text-primary-foreground' : 
                      'bg-card border-muted text-muted-foreground'
                    }`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <span className={`text-sm font-medium ${
                      isCurrent ? 'text-primary font-bold' : 
                      isCompleted ? 'text-foreground' : 
                      'text-muted-foreground'
                    }`}>
                      {step.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {order.trackingNumber && (
          <div className="mt-8 p-4 bg-muted rounded-md flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground mb-1">Tracking Number</p>
              <p className="font-mono font-medium">{order.trackingNumber}</p>
            </div>
            <Button variant="outline" size="sm">Track Package</Button>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 space-y-8">
          <div className="bg-card border rounded-lg overflow-hidden">
            <div className="p-6 border-b">
              <h2 className="font-bold text-lg">Items in this order</h2>
            </div>
            <div className="divide-y">
              {order.items?.map((item) => (
                <div key={item.id} className="p-6 flex items-start gap-4">
                  <div className="w-20 aspect-[3/4] bg-muted rounded-md overflow-hidden flex-shrink-0">
                    <img 
                      src={item.productImage || "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=800&q=80"} 
                      alt={item.productName}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <Link href={`/product/${item.productId}`} className="font-serif font-bold hover:text-primary transition-colors block truncate">
                      {item.productName}
                    </Link>
                    <div className="text-sm text-muted-foreground mt-1">
                      {item.size && <span className="mr-3">Size: {item.size}</span>}
                      {item.color && <span>Color: {item.color}</span>}
                    </div>
                    <div className="text-sm font-medium mt-2">
                      Rs. {item.price?.toLocaleString()} x {item.quantity}
                    </div>
                  </div>
                  <div className="font-bold text-right">
                    Rs. {((item.price || 0) * (item.quantity || 1)).toLocaleString()}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="space-y-8">
          <div className="bg-card border rounded-lg p-6">
            <h2 className="font-bold text-lg mb-4">Order Summary</h2>
            <div className="space-y-3 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Subtotal</span>
                <span>Rs. {order.subtotal?.toLocaleString()}</span>
              </div>
              {order.discount ? (
                <div className="flex justify-between text-primary">
                  <span>Discount {order.couponCode ? `(${order.couponCode})` : ''}</span>
                  <span>-Rs. {order.discount.toLocaleString()}</span>
                </div>
              ) : null}
              {order.codFee ? (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">COD Fee</span>
                  <span>Rs. {order.codFee.toLocaleString()}</span>
                </div>
              ) : null}
              <Separator />
              <div className="flex justify-between text-base font-bold">
                <span>Total</span>
                <span>Rs. {order.total?.toLocaleString()}</span>
              </div>
            </div>
          </div>

          <div className="bg-card border rounded-lg p-6 space-y-6">
            <div>
              <h3 className="text-sm font-bold text-muted-foreground uppercase tracking-wider mb-2">Shipping Address</h3>
              <p className="font-medium mb-1">{order.customerName}</p>
              <p className="text-sm text-muted-foreground">{order.shippingAddress?.street}</p>
              <p className="text-sm text-muted-foreground">{order.shippingAddress?.city}, {order.shippingAddress?.province}</p>
              {order.shippingAddress?.postalCode && <p className="text-sm text-muted-foreground">{order.shippingAddress?.postalCode}</p>}
            </div>
            
            <Separator />
            
            <div>
              <h3 className="text-sm font-bold text-muted-foreground uppercase tracking-wider mb-2">Payment Info</h3>
              <p className="text-sm font-medium capitalize mb-2">{order.paymentMethod?.replace('_', ' ')}</p>
              
              {order.paymentMethod !== 'cod' && (
                <div className="mt-3">
                  {order.proofImageUrl ? (
                    <div className="flex items-center gap-2 text-sm text-green-600 bg-green-50 dark:bg-green-950/30 p-2 rounded">
                      <FileImage className="w-4 h-4" />
                      Payment proof uploaded
                    </div>
                  ) : order.status === 'pending' ? (
                    <Link href={`/checkout/payment/${order.id}`}>
                      <Button variant="outline" size="sm" className="w-full">Upload Payment Proof</Button>
                    </Link>
                  ) : null}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
