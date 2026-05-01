import { useGetMyOrders } from "@workspace/api-client-react";
import { Link } from "wouter";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Loader2, Package } from "lucide-react";
import { format } from "date-fns";

export default function Orders() {
  const { isAuthenticated } = useAuth();
  const { data: orderData, isLoading } = useGetMyOrders({
    query: { enabled: isAuthenticated }
  });

  if (!isAuthenticated) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <h1 className="text-2xl font-bold mb-4">Please login to view your orders</h1>
        <Link href="/login">
          <Button>Login</Button>
        </Link>
      </div>
    );
  }

  if (isLoading) {
    return <div className="flex h-[60vh] items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;
  }

  const orders = orderData?.orders || [];

  return (
    <div className="container mx-auto px-4 py-12 max-w-4xl">
      <h1 className="font-serif text-3xl font-bold mb-8">My Orders</h1>

      {orders.length === 0 ? (
        <div className="text-center py-16 bg-card border rounded-lg">
          <Package className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
          <h2 className="text-xl font-bold mb-2">No orders yet</h2>
          <p className="text-muted-foreground mb-6">Looks like you haven't placed any orders.</p>
          <Link href="/shop">
            <Button>Start Shopping</Button>
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          {orders.map((order) => (
            <div key={order.id} className="bg-card border rounded-lg overflow-hidden flex flex-col sm:flex-row">
              <div className="p-6 flex-1">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-4 gap-2">
                  <div>
                    <span className="font-bold text-lg">Order #{order.id?.slice(0, 8).toUpperCase()}</span>
                    <p className="text-sm text-muted-foreground">
                      {order.createdAt ? format(new Date(order.createdAt), 'PPP') : ''}
                    </p>
                  </div>
                  <Badge variant={
                    order.status === 'delivered' ? 'default' : 
                    order.status === 'cancelled' || order.status === 'rejected' ? 'destructive' : 
                    'secondary'
                  } className="w-fit capitalize">
                    {order.status}
                  </Badge>
                </div>

                <div className="flex items-center gap-4 mb-4">
                  <div className="flex -space-x-2">
                    {order.items?.slice(0, 3).map((item, i) => (
                      <div key={i} className="w-10 h-10 rounded-full border-2 border-background overflow-hidden bg-muted">
                        <img src={item.productImage || "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=100&q=80"} alt="" className="w-full h-full object-cover" />
                      </div>
                    ))}
                    {(order.items?.length || 0) > 3 && (
                      <div className="w-10 h-10 rounded-full border-2 border-background bg-muted flex items-center justify-center text-xs font-bold">
                        +{(order.items?.length || 0) - 3}
                      </div>
                    )}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {order.items?.length || 0} items
                  </div>
                </div>

                <div className="text-sm">
                  <span className="text-muted-foreground mr-2">Total:</span>
                  <span className="font-bold">Rs. {order.total?.toLocaleString()}</span>
                </div>
              </div>
              <div className="bg-muted p-6 sm:w-48 flex flex-col justify-center items-center gap-3 border-t sm:border-t-0 sm:border-l">
                <Link href={`/orders/${order.id}`} className="w-full">
                  <Button variant="outline" className="w-full">View Details</Button>
                </Link>
                {order.status === 'pending' && order.paymentMethod !== 'cod' && !order.proofImageUrl && (
                  <Link href={`/checkout/payment/${order.id}`} className="w-full">
                    <Button className="w-full">Pay Now</Button>
                  </Link>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
