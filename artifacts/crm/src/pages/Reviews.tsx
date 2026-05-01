import { useState } from "react";
import { useGetAdminReviews, useApproveReview, useRejectReview, useReplyToReview, Review } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Star } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function Reviews() {
  const [filter, setFilter] = useState<string>("all");
  const [replyingReview, setReplyingReview] = useState<Review | null>(null);
  const [replyText, setReplyText] = useState("");
  
  const { data: reviews, isLoading, refetch } = useGetAdminReviews({
    approved: filter === "approved" ? true : filter === "pending" ? false : undefined,
  });

  const approveReview = useApproveReview();
  const rejectReview = useRejectReview();
  const replyToReview = useReplyToReview();
  const { toast } = useToast();

  const handleApprove = async (id: string) => {
    try {
      await approveReview.mutateAsync({ id });
      toast({ title: "Review approved" });
      refetch();
    } catch (e) {
      toast({ title: "Error approving review", variant: "destructive" });
    }
  };

  const handleReject = async (id: string) => {
    try {
      await rejectReview.mutateAsync({ id });
      toast({ title: "Review rejected" });
      refetch();
    } catch (e) {
      toast({ title: "Error rejecting review", variant: "destructive" });
    }
  };

  const handleReply = async () => {
    if (!replyingReview?.id || !replyText.trim()) return;
    try {
      await replyToReview.mutateAsync({ id: replyingReview.id, data: { reply: replyText } });
      toast({ title: "Reply posted" });
      setReplyingReview(null);
      setReplyText("");
      refetch();
    } catch (e) {
      toast({ title: "Error posting reply", variant: "destructive" });
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold font-serif tracking-tight text-foreground">Reviews</h1>
      </div>

      <Card>
        <CardHeader className="pb-4">
          <Tabs value={filter} onValueChange={setFilter}>
            <TabsList>
              <TabsTrigger value="all">All</TabsTrigger>
              <TabsTrigger value="pending">Pending Approval</TabsTrigger>
              <TabsTrigger value="approved">Approved</TabsTrigger>
            </TabsList>
          </Tabs>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-center py-4">Loading...</div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Customer</TableHead>
                  <TableHead>Rating</TableHead>
                  <TableHead className="w-1/3">Review</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead className="text-right">Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {reviews?.map((review) => (
                  <TableRow key={review.id}>
                    <TableCell className="font-medium">{review.customerName}</TableCell>
                    <TableCell>
                      <div className="flex text-primary">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star key={i} className={`w-4 h-4 ${i < (review.rating || 0) ? "fill-current" : "opacity-30"}`} />
                        ))}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm">{review.text}</div>
                      {review.adminReply && (
                        <div className="mt-2 text-xs bg-muted p-2 rounded border border-border">
                          <strong>Reply:</strong> {review.adminReply}
                        </div>
                      )}
                    </TableCell>
                    <TableCell>
                      {review.approved ? (
                        <Badge variant="outline" className="border-green-500 text-green-600">Approved</Badge>
                      ) : (
                        <Badge variant="secondary">Pending</Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end space-x-2">
                        {!review.approved && (
                          <>
                            <Button size="sm" onClick={() => review.id && handleApprove(review.id)}>Approve</Button>
                            <Button size="sm" variant="destructive" onClick={() => review.id && handleReject(review.id)}>Reject</Button>
                          </>
                        )}
                        <Button size="sm" variant="outline" onClick={() => { setReplyingReview(review); setReplyText(review.adminReply || ""); }}>
                          Reply
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
                {!reviews?.length && (
                  <TableRow>
                    <TableCell colSpan={5} className="text-center py-4">No reviews found</TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Dialog open={!!replyingReview} onOpenChange={(open) => !open && setReplyingReview(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Reply to Review</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="bg-muted p-3 rounded text-sm">
              "{replyingReview?.text}"
            </div>
            <div className="space-y-2">
              <label className="text-sm font-medium">Your Reply</label>
              <Input
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                placeholder="Write your reply here..."
              />
            </div>
            <div className="flex justify-end space-x-2">
              <Button variant="outline" onClick={() => setReplyingReview(null)}>Cancel</Button>
              <Button onClick={handleReply} disabled={!replyText.trim()}>Post Reply</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}