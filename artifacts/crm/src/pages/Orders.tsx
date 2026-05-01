import { useState } from "react";
import { useGetAdminOrders, useApproveOrder, useRejectOrder, Order } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Link } from "wouter";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";

export default function Orders() {
  const [statusTab, setStatusTab] = useState<string>("all");
  const [search, setSearch] = useState("");
  
  const { data: ordersData, isLoading, refetch } = useGetAdminOrders({
    status: statusTab !== "all" ? statusTab : undefined,
    search: search || undefined,
  });

  const [rejectingOrder, setRejectingOrder] = useState<Order | null>(null);
  const [rejectReason, setRejectReason] = useState("");

  const approveOrder = useApproveOrder();
  const rejectOrder = useRejectOrder();
  const { toast } = useToast();

  const handleApprove = async (id: string) => {
    try {
      await approveOrder.mutateAsync({ id });
      toast({ title: "Order approved successfully" });
      refetch();
    } catch (err) {
      toast({ title: "Error approving order", variant: "destructive" });
    }
  };

  const handleReject = async () => {
    if (!rejectingOrder?.id) return;
    try {
      await rejectOrder.mutateAsync({ id: rejectingOrder.id, data: { reason: rejectReason } });
      toast({ title: "Order rejected" });
      setRejectingOrder(null);
      setRejectReason("");
      refetch();
    } catch (err) {
      toast({ title: "Error rejecting order", variant: "destructive" });
    }
  };

  const tabs = [
    { value: "all", label: "All" },
    { value: "pending_approval", label: "Pending Approval" },
    { value: "confirmed", label: "Confirmed" },
    { value: "packed", label: "Packed" },
    { value: "shipped", label: "Shipped" },
    { value: "delivered", label: "Delivered" },
    { value: "rejected", label: "Rejected" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold font-serif tracking-tight text-foreground">Orders</h1>
      </div>

      <Card>
        <CardHeader className="pb-4">
          <div className="flex flex-col space-y-4 sm:flex-row sm:space-y-0 sm:justify-between items-start sm:items-center">
            <Tabs value={statusTab} onValueChange={setStatusTab} className="w-full sm:w-auto">
              <TabsList className="flex flex-wrap h-auto">
                {tabs.map((tab) => (
                  <TabsTrigger key={tab.value} value={tab.value} className="text-xs">
                    {tab.label}
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>
            <Input
              placeholder="Search orders..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="max-w-xs"
            />
          </div>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-center py-4">Loading...</div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Order ID</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Total</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {ordersData?.orders?.map((order) => (
                  <TableRow key={order.id}>
                    <TableCell className="font-medium">
                      <Link href={`/orders/${order.id}`} className="text-primary hover:underline">
                        #{order.id?.substring(0, 8)}
                      </Link>
                    </TableCell>
                    <TableCell>
                      <div className="font-medium">{order.customerName}</div>
                      <div className="text-xs text-muted-foreground">{order.customerEmail}</div>
                    </TableCell>
                    <TableCell>{new Date(order.createdAt || "").toLocaleDateString()}</TableCell>
                    <TableCell>Rs. {order.total}</TableCell>
                    <TableCell>
                      <Badge variant={order.status === "pending_approval" ? "destructive" : "outline"}>
                        {order.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      {order.status === "pending_approval" && (
                        <div className="flex justify-end space-x-2">
                          <Button size="sm" onClick={() => order.id && handleApprove(order.id)}>Approve</Button>
                          <Button size="sm" variant="destructive" onClick={() => setRejectingOrder(order)}>Reject</Button>
                        </div>
                      )}
                      <Link href={`/orders/${order.id}`} className="ml-2">
                        <Button size="sm" variant="outline">View</Button>
                      </Link>
                    </TableCell>
                  </TableRow>
                ))}
                {!ordersData?.orders?.length && (
                  <TableRow>
                    <TableCell colSpan={6} className="text-center py-4">No orders found</TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Dialog open={!!rejectingOrder} onOpenChange={(open) => !open && setRejectingOrder(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reject Order #{rejectingOrder?.id?.substring(0, 8)}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium">Rejection Reason</label>
              <Input
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                placeholder="e.g. Payment proof invalid"
              />
            </div>
            <div className="flex justify-end space-x-2">
              <Button variant="outline" onClick={() => setRejectingOrder(null)}>Cancel</Button>
              <Button variant="destructive" onClick={handleReject} disabled={!rejectReason.trim()}>Reject Order</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}