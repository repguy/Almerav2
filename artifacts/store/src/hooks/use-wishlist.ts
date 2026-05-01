import { useAddToWishlist, useRemoveFromWishlist, useGetWishlist, getGetWishlistQueryKey } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/lib/auth";

export function useToggleWishlist(productId?: string) {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const { isAuthenticated } = useAuth();
  
  const { data: wishlist } = useGetWishlist({
    query: {
      enabled: isAuthenticated,
      queryKey: getGetWishlistQueryKey()
    }
  });
  
  const { mutate: add } = useAddToWishlist({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetWishlistQueryKey() });
        toast({ title: "Added to wishlist" });
      }
    }
  });

  const { mutate: remove } = useRemoveFromWishlist({
    mutation: {
      onSuccess: () => {
        queryClient.invalidateQueries({ queryKey: getGetWishlistQueryKey() });
        toast({ title: "Removed from wishlist" });
      }
    }
  });

  const isInWishlist = productId && wishlist?.products?.some(p => p.id === productId);

  const toggleWishlist = () => {
    if (!isAuthenticated) {
      toast({ title: "Please login to manage wishlist", variant: "destructive" });
      return;
    }
    if (!productId) return;

    if (isInWishlist) {
      remove({ data: { productId } });
    } else {
      add({ data: { productId } });
    }
  };

  return { toggleWishlist, isInWishlist };
}
