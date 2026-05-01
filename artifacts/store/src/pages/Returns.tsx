import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";

export default function Returns() {
  return (
    <div className="container mx-auto px-4 py-12 max-w-3xl">
      <div className="mb-8">
        <Link href="/" className="inline-flex items-center text-sm text-muted-foreground hover:text-primary mb-6">
          <ArrowLeft className="mr-2 h-4 w-4" /> Back to Home
        </Link>
        <h1 className="font-serif text-4xl font-bold mb-4">Returns & Exchanges</h1>
        <p className="text-muted-foreground">Everything you need to know about our return policy.</p>
      </div>

      <div className="prose prose-stone max-w-none prose-headings:font-serif">
        <div className="bg-muted p-6 rounded-lg mb-8">
          <h3 className="font-bold text-lg mb-2 mt-0">Our 14-Day Guarantee</h3>
          <p className="mb-0">
            We want you to love your Terracotta pieces. If you're not completely satisfied with your purchase, 
            you can return or exchange eligible items within 14 days of delivery.
          </p>
        </div>

        <h2>Return Conditions</h2>
        <p>To be eligible for a return or exchange, items must be:</p>
        <ul>
          <li>Unworn, unwashed, and in their original condition</li>
          <li>Have all original tags attached</li>
          <li>Include the original packaging</li>
          <li>Not be a final sale item (clearance items are non-refundable)</li>
        </ul>

        <h2>How to Return an Item</h2>
        <ol>
          <li><strong>Contact Us:</strong> Email our team at support@terracotta.pk with your order number and reason for return.</li>
          <li><strong>Wait for Approval:</strong> Our team will review your request and send you a Return Authorization number and shipping instructions within 24 hours.</li>
          <li><strong>Pack the Item:</strong> Safely pack the item in its original packaging, including any accessories or manuals that shipped with it.</li>
          <li><strong>Ship it Back:</strong> Send the package to the address provided in the return instructions. We recommend using a trackable shipping service.</li>
        </ol>

        <h2>Refund Process</h2>
        <p>
          Once we receive and inspect your returned item, we will notify you of the approval or rejection of your refund. 
          If approved, your refund will be processed to the original method of payment within 5-7 business days.
        </p>
        <p>
          <strong>Note for COD Orders:</strong> For Cash on Delivery orders, refunds will be issued via bank transfer or EasyPaisa/JazzCash. 
          Our support team will request your account details when processing the return.
        </p>

        <h2>Exchanges</h2>
        <p>
          If you need a different size or color, the fastest way to ensure you get what you want is to return the item you have, 
          and once the return is accepted, make a separate purchase for the new item. Alternatively, you can specify your exchange 
          request when contacting our support team.
        </p>

        <h2>Damaged or Defective Items</h2>
        <p>
          We carefully inspect every item before it leaves our warehouse, but if you receive a defective or damaged product, 
          please contact us immediately at support@terracotta.pk with photos of the issue. We will arrange a replacement or 
          full refund, including return shipping costs.
        </p>

        <div className="mt-12 pt-8 border-t flex flex-col sm:flex-row items-center justify-between gap-4">
          <div>
            <h3 className="font-bold text-lg mb-1">Still need help?</h3>
            <p className="text-muted-foreground text-sm">Our customer service team is ready to assist you.</p>
          </div>
          <Link href="/contact">
            <Button>Contact Support</Button>
          </Link>
        </div>
      </div>
    </div>
  );
}
