import { useParams } from "wouter";
import { useGetAdminCustomer, useUpdateCustomerTags } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { Link } from "wouter";

export default function CustomerDetail() {
  const { id } = useParams();
  const { data: customer, isLoading, refetch } = useGetAdminCustomer(id || "", { query: { enabled: !!id } });
  const updateTags = useUpdateCustomerTags();
  const { toast } = useToast();
  
  const [newTag, setNewTag] = useState("");
  const [tags, setTags] = useState<string[]>([]);

  useEffect(() => {
    if (customer?.tags) {
      setTags(customer.tags);
    }
  }, [customer]);

  if (isLoading) return <div className="p-6">Loading...</div>;
  if (!customer) return <div className="p-6">Customer not found</div>;

  const handleAddTag = async () => {
    if (!newTag.trim() || !id) return;
    const updatedTags = [...tags, newTag.trim()];
    
    try {
      await updateTags.mutateAsync({ id, data: { tags: updatedTags } });
      setTags(updatedTags);
      setNewTag("");
      toast({ title: "Tag added successfully" });
      refetch();
    } catch (e) {
      toast({ title: "Failed to add tag", variant: "destructive" });
    }
  };

  const handleRemoveTag = async (tagToRemove: string) => {
    if (!id) return;
    const updatedTags = tags.filter(t => t !== tagToRemove);
    
    try {
      await updateTags.mutateAsync({ id, data: { tags: updatedTags } });
      setTags(updatedTags);
      toast({ title: "Tag removed successfully" });
      refetch();
    } catch (e) {
      toast({ title: "Failed to remove tag", variant: "destructive" });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold font-serif tracking-tight text-foreground">Customer Profile</h1>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Details</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <div className="text-sm font-medium text-muted-foreground">Name</div>
                <div className="text-base">{customer.name || "Unknown"}</div>
              </div>
              <div>
                <div className="text-sm font-medium text-muted-foreground">Email</div>
                <div className="text-base">{customer.email}</div>
              </div>
              <div>
                <div className="text-sm font-medium text-muted-foreground">Phone</div>
                <div className="text-base">{customer.phone || "Not provided"}</div>
              </div>
              <div>
                <div className="text-sm font-medium text-muted-foreground">Joined</div>
                <div className="text-base">{new Date(customer.createdAt || "").toLocaleDateString()}</div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Tags</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2 mb-4">
                {tags.map(tag => (
                  <Badge key={tag} variant="secondary" className="flex items-center gap-1">
                    {tag}
                    <button onClick={() => handleRemoveTag(tag)} className="ml-1 text-muted-foreground hover:text-foreground">
                      &times;
                    </button>
                  </Badge>
                ))}
                {tags.length === 0 && <span className="text-sm text-muted-foreground">No tags</span>}
              </div>
              <div className="flex gap-2">
                <Input 
                  value={newTag} 
                  onChange={e => setNewTag(e.target.value)} 
                  placeholder="New tag..." 
                  onKeyDown={e => e.key === 'Enter' && handleAddTag()}
                />
                <Button onClick={handleAddTag} variant="outline">Add</Button>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="md:col-span-2 space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <Card>
              <CardContent className="p-6">
                <div className="text-sm font-medium text-muted-foreground mb-2">Total Spent</div>
                <div className="text-3xl font-bold">Rs. {customer.totalSpent || 0}</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-6">
                <div className="text-sm font-medium text-muted-foreground mb-2">Total Orders</div>
                <div className="text-3xl font-bold">{customer.orderCount || 0}</div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>Order History</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Order ID</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Total</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {customer.orders?.map((order) => (
                    <TableRow key={order.id}>
                      <TableCell>
                        <Link href={`/orders/${order.id}`} className="text-primary hover:underline">
                          #{order.id?.substring(0, 8)}
                        </Link>
                      </TableCell>
                      <TableCell>{new Date(order.createdAt || "").toLocaleDateString()}</TableCell>
                      <TableCell>
                        <Badge variant="outline">{order.status}</Badge>
                      </TableCell>
                      <TableCell className="text-right">Rs. {order.total}</TableCell>
                    </TableRow>
                  ))}
                  {(!customer.orders || customer.orders.length === 0) && (
                    <TableRow>
                      <TableCell colSpan={4} className="text-center py-4">No orders yet</TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}