import { useParams, Link } from "wouter";
import { useState } from "react";
import { useGetOrder, useGetPaymentSettings, useUploadPaymentProof, getGetOrderQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { CheckCircle2, Copy, Loader2, Upload } from "lucide-react";

export default function Payment() {
  const { orderId } = useParams<{ orderId: string }>();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [file, setFile] = useState<File | null>(null);

  const { data: order, isLoading: isOrderLoading } = useGetOrder(orderId!, {
    query: { enabled: !!orderId, queryKey: getGetOrderQueryKey(orderId!) }
  });

  const { data: paymentSettings, isLoading: isPaymentLoading } = useGetPaymentSettings();

  const { mutate: uploadProof, isPending: isUploading } = useUploadPaymentProof(orderId!, {
    mutation: {
      onSuccess: () => {
        toast({ title: "Payment proof uploaded successfully" });
        queryClient.invalidateQueries({ queryKey: getGetOrderQueryKey(orderId!) });
      },
      onError: (err) => {
        toast({ title: "Failed to upload proof", description: err.message, variant: "destructive" });
      }
    }
  });

  if (isOrderLoading || isPaymentLoading) {
    return <div className="flex h-[60vh] items-center justify-center"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;
  }

  if (!order) {
    return <div className="container mx-auto px-4 py-20 text-center">Order not found.</div>;
  }

  if (order.paymentMethod === "cod") {
    return (
      <div className="container mx-auto px-4 py-20 max-w-2xl text-center">
        <div className="w-20 h-20 bg-primary/10 rounded-full flex items-center justify-center mx-auto mb-6">
          <CheckCircle2 className="w-10 h-10 text-primary" />
        </div>
        <h1 className="font-serif text-3xl font-bold mb-4">Order Confirmed!</h1>
        <p className="text-lg text-muted-foreground mb-8">
          Thank you for your order. Your order number is <span className="font-bold text-foreground">#{order.id?.slice(0, 8).toUpperCase()}</span>.
          We will process your order and you will pay cash upon delivery.
        </p>
        <div className="flex justify-center gap-4">
          <Link href="/shop">
            <Button variant="outline">Continue Shopping</Button>
          </Link>
          <Link href={`/orders/${order.id}`}>
            <Button>View Order Details</Button>
          </Link>
        </div>
      </div>
    );
  }

  const paymentSetting = paymentSettings?.find(p => p.type === order.paymentMethod);

  const handleCopy = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({ title: "Copied to clipboard" });
  };

  const handleUpload = (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) {
      toast({ title: "Please select a file first", variant: "destructive" });
      return;
    }
    
    // Convert to base64 for the API
    const reader = new FileReader();
    reader.onload = () => {
      const base64String = reader.result as string;
      uploadProof({ data: { proofImageUrl: base64String } });
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="container mx-auto px-4 py-12 max-w-3xl">
      <div className="text-center mb-10">
        <h1 className="font-serif text-3xl font-bold mb-4">Complete Your Payment</h1>
        <p className="text-muted-foreground">
          Order <span className="font-bold text-foreground">#{order.id?.slice(0, 8).toUpperCase()}</span> • Total: <span className="font-bold text-foreground">Rs. {order.total?.toLocaleString()}</span>
        </p>
      </div>

      <div className="bg-card border rounded-lg p-6 md:p-8 mb-8">
        <h2 className="text-xl font-bold mb-6 capitalize">{paymentSetting?.type?.replace('_', ' ')} Details</h2>
        
        {paymentSetting ? (
          <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {paymentSetting.accountName && (
                <div>
                  <Label className="text-muted-foreground">Account Title</Label>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="font-medium text-lg">{paymentSetting.accountName}</span>
                    <Button variant="ghost" size="icon" onClick={() => handleCopy(paymentSetting.accountName!)}>
                      <Copy className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              )}
              {paymentSetting.accountNumber && (
                <div>
                  <Label className="text-muted-foreground">Account Number</Label>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="font-medium text-lg">{paymentSetting.accountNumber}</span>
                    <Button variant="ghost" size="icon" onClick={() => handleCopy(paymentSetting.accountNumber!)}>
                      <Copy className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              )}
              {paymentSetting.bankName && (
                <div>
                  <Label className="text-muted-foreground">Bank Name</Label>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="font-medium text-lg">{paymentSetting.bankName}</span>
                  </div>
                </div>
              )}
              {paymentSetting.iban && (
                <div>
                  <Label className="text-muted-foreground">IBAN</Label>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="font-medium text-lg">{paymentSetting.iban}</span>
                    <Button variant="ghost" size="icon" onClick={() => handleCopy(paymentSetting.iban!)}>
                      <Copy className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              )}
            </div>

            {paymentSetting.qrImage && (
              <div className="mt-6">
                <Label className="text-muted-foreground mb-2 block">Scan QR Code</Label>
                <div className="w-48 h-48 border rounded-md overflow-hidden bg-white flex items-center justify-center">
                  <img src={paymentSetting.qrImage} alt="Payment QR" className="max-w-full max-h-full" />
                </div>
              </div>
            )}
          </div>
        ) : (
          <p className="text-destructive">Payment details not available.</p>
        )}
      </div>

      <div className="bg-card border rounded-lg p-6 md:p-8">
        <h2 className="text-xl font-bold mb-6">Upload Payment Proof</h2>
        
        {order.proofImageUrl ? (
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-green-600 font-medium">
              <CheckCircle2 className="w-5 h-5" />
              Proof uploaded successfully
            </div>
            <div className="w-full max-w-sm aspect-video border rounded-md overflow-hidden bg-muted">
              <img src={order.proofImageUrl} alt="Payment Proof" className="w-full h-full object-contain" />
            </div>
            <p className="text-sm text-muted-foreground">
              Your order status will be updated once our team verifies the payment.
            </p>
            <div className="pt-4">
              <Link href={`/orders/${order.id}`}>
                <Button>View Order Details</Button>
              </Link>
            </div>
          </div>
        ) : (
          <form onSubmit={handleUpload} className="space-y-6">
            <p className="text-sm text-muted-foreground">
              Please transfer the exact amount and upload a screenshot of the transaction receipt.
            </p>
            
            <div className="grid w-full max-w-sm items-center gap-1.5">
              <Label htmlFor="receipt">Receipt Screenshot</Label>
              <Input 
                id="receipt" 
                type="file" 
                accept="image/*"
                onChange={(e) => setFile(e.target.files?.[0] || null)}
                required
              />
            </div>

            <Button type="submit" disabled={isUploading || !file}>
              {isUploading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Upload className="w-4 h-4 mr-2" />}
              Upload Proof
            </Button>
          </form>
        )}
      </div>
    </div>
  );
}
