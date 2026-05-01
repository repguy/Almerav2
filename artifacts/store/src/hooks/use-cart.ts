import { useAddCartItem, useGetCart, getGetCartQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";

export function useAddToCart() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  
  const { mutate: addToCart, isPending } = useAddCartItem({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetCartQueryKey() });
        toast({
          title: "Added to cart",
          description: "The item has been added to your cart.",
        });
      },
      onError: (error: any) => {
        toast({
          title: "Failed to add to cart",
          description: error.message || "An unexpected error occurred.",
          variant: "destructive",
        });
      }
    }
  });

  return {
    addToCart: (data: { productId: string; quantity: number; size?: string; color?: string }) => {
      addToCart({ data });
    },
    isAdding: isPending
  };
}
