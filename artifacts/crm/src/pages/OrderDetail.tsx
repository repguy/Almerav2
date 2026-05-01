import { useParams } from "wouter";
import { useGetOrder, useUpdateOrderStatus, Order } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { Separator } from "@/components/ui/separator";

export default function OrderDetail() {
  const { id } = useParams();
  const { data: order, isLoading, refetch } = useGetOrder(id || "", { query: { enabled: !!id } });
  const updateStatus = useUpdateOrderStatus();
  const { toast } = useToast();

  const [status, setStatus] = useState<string>("");
  const [trackingNumber, setTrackingNumber] = useState("");
  const [note, setNote] = useState("");

  useEffect(() => {
    if (order) {
      setStatus(order.status || "");
      setTrackingNumber(order.trackingNumber || "");
      setNote(order.note || "");
    }
  }, [order]);

  if (isLoading) return <div className="p-6">Loading...</div>;
  if (!order) return <div className="p-6">Order not found</div>;

  const handleUpdateStatus = async () => {
    if (!id) return;
    try {
      await updateStatus.mutateAsync({
        id,
        data: {
          status,
          trackingNumber: status === "shipped" ? trackingNumber : undefined,
          note
        }
      });
      toast({ title: "Order status updated" });
      refetch();
    } catch (err) {
      toast({ title: "Error updating order", variant: "destructive" });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold font-serif tracking-tight text-foreground">Order #{order.id?.substring(0, 8)}</h1>
        <Badge variant={order.status === "pending_approval" ? "destructive" : "outline"} className="text-sm">
          {order.status}
        </Badge>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Order Items</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Product</TableHead>
                    <TableHead>Price</TableHead>
                    <TableHead>Quantity</TableHead>
                    <TableHead className="text-right">Total</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {order.items?.map((item) => (
                    <TableRow key={item.id}>
                      <TableCell>
                        <div className="flex items-center space-x-3">
                          {item.productImage ? (
                            <img src={item.productImage} alt={item.productName} className="w-10 h-10 rounded object-cover" />
                          ) : (
                            <div className="w-10 h-10 bg-muted rounded flex items-center justify-center text-xs">img</div>
                          )}
                          <div>
                            <div className="font-medium">{item.productName}</div>
                            <div className="text-xs text-muted-foreground">
                              {item.size && `Size: ${item.size}`} {item.color && `Color: ${item.color}`}
                            </div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>Rs. {item.price}</TableCell>
                      <TableCell>{item.quantity}</TableCell>
                      <TableCell className="text-right">Rs. {(item.price || 0) * (item.quantity || 0)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              <div className="mt-6 space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Subtotal</span>
                  <span>Rs. {order.subtotal}</span>
                </div>
                {order.discount ? (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Discount {order.couponCode ? `(${order.couponCode})` : ""}</span>
                    <span className="text-destructive">-Rs. {order.discount}</span>
                  </div>
                ) : null}
                <div className="flex justify-between">
                  <span className="text-muted-foreground">COD Fee</span>
                  <span>Rs. {order.codFee || 0}</span>
                </div>
                <Separator className="my-2" />
                <div className="flex justify-between font-bold text-base">
                  <span>Total</span>
                  <span>Rs. {order.total}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Customer Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <div className="font-medium">{order.customerName}</div>
                <div className="text-sm text-muted-foreground">{order.customerEmail}</div>
                <div className="text-sm text-muted-foreground">{order.customerPhone}</div>
              </div>
              <Separator />
              <div>
                <div className="font-medium mb-1">Shipping Address</div>
                <div className="text-sm text-muted-foreground">
                  {order.shippingAddress?.street}<br />
                  {order.shippingAddress?.city}, {order.shippingAddress?.province}<br />
                  {order.shippingAddress?.postalCode}
                </div>
              </div>
              <Separator />
              <div>
                <div className="font-medium mb-1">Payment Method</div>
                <div className="text-sm text-muted-foreground capitalize">{order.paymentMethod}</div>
              </div>
              {order.proofImageUrl && (
                <div>
                  <div className="font-medium mb-1">Payment Proof</div>
                  <a href={order.proofImageUrl} target="_blank" rel="noreferrer">
                    <img src={order.proofImageUrl} alt="Payment Proof" className="w-full rounded border mt-2 hover:opacity-90 cursor-pointer" />
                  </a>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Update Status</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">Status</label>
                <Select value={status} onValueChange={setStatus}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="placed">Placed</SelectItem>
                    <SelectItem value="pending_approval">Pending Approval</SelectItem>
                    <SelectItem value="confirmed">Confirmed</SelectItem>
                    <SelectItem value="packed">Packed</SelectItem>
                    <SelectItem value="shipped">Shipped</SelectItem>
                    <SelectItem value="delivered">Delivered</SelectItem>
                    <SelectItem value="rejected">Rejected</SelectItem>
                    <SelectItem value="cancelled">Cancelled</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {status === "shipped" && (
                <div className="space-y-2">
                  <label className="text-sm font-medium">Tracking Number</label>
                  <Input 
                    value={trackingNumber} 
                    onChange={(e) => setTrackingNumber(e.target.value)} 
                    placeholder="Enter tracking number"
                  />
                </div>
              )}

              <div className="space-y-2">
                <label className="text-sm font-medium">Admin Note</label>
                <Input 
                  value={note} 
                  onChange={(e) => setNote(e.target.value)} 
                  placeholder="Internal note (optional)"
                />
              </div>

              <Button onClick={handleUpdateStatus} className="w-full">Update Order</Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}