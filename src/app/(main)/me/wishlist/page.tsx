import type { Metadata } from "next";
import { WishlistView } from "@/features/wishlist/components/WishlistView";

export const metadata: Metadata = {
  title: "들어볼래요",
};

export default function WishlistPage() {
  return <WishlistView />;
}
