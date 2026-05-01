import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { Link } from "wouter";
import { Button } from "@/components/ui/button";

export default function FAQ() {
  const faqs = [
    {
      question: "How long does shipping take?",
      answer: "Standard shipping typically takes 3-5 business days within major cities, and 5-7 business days for other areas. You will receive a tracking number once your order ships."
    },
    {
      question: "What payment methods do you accept?",
      answer: "We accept Cash on Delivery (COD), EasyPaisa, JazzCash, and direct bank transfers. For digital payments, you'll need to upload a screenshot of your transaction receipt."
    },
    {
      question: "Do you offer international shipping?",
      answer: "Currently, we only ship within Pakistan. We are hoping to expand internationally in the future!"
    },
    {
      question: "How can I track my order?",
      answer: "Once your order is shipped, you will receive an email with a tracking number. You can also view your order status and tracking information in your account dashboard under 'My Orders'."
    },
    {
      question: "What is your return policy?",
      answer: "We offer returns within 14 days of delivery for unworn, unwashed items with tags still attached. Please check our Returns Policy page for detailed instructions."
    },
    {
      question: "How do I know what size to order?",
      answer: "Each product page includes a detailed size guide. We recommend measuring yourself and comparing it to our size chart to find the perfect fit."
    },
    {
      question: "Can I modify or cancel my order after placing it?",
      answer: "We process orders quickly, but if you contact us within 2 hours of placing your order, we can usually make modifications or cancellations. Please reach out to our support team immediately."
    }
  ];

  return (
    <div className="container mx-auto px-4 py-12 max-w-3xl">
      <div className="text-center mb-12">
        <h1 className="font-serif text-4xl font-bold mb-4">Frequently Asked Questions</h1>
        <p className="text-muted-foreground">
          Find answers to common questions about our products, shipping, returns, and more.
        </p>
      </div>

      <div className="bg-card border rounded-lg p-6 md:p-8 mb-12">
        <Accordion type="single" collapsible className="w-full">
          {faqs.map((faq, index) => (
            <AccordionItem key={index} value={`item-${index}`}>
              <AccordionTrigger className="text-left font-bold">{faq.question}</AccordionTrigger>
              <AccordionContent className="text-muted-foreground leading-relaxed">
                {faq.answer}
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>

      <div className="text-center bg-muted rounded-lg p-8">
        <h2 className="font-serif text-2xl font-bold mb-4">Still have questions?</h2>
        <p className="text-muted-foreground mb-6">
          Our customer support team is here to help you with anything you need.
        </p>
        <Link href="/contact">
          <Button>Contact Us</Button>
        </Link>
      </div>
    </div>
  );
}
