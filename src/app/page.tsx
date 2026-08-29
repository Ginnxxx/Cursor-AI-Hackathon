import { MarketplaceShell } from "@/components/marketplace-shell";
import type { MarketplaceUser } from "@/features/marketplace/types";
import { getCurrentUser } from "@/lib/auth";

export default async function Home() {
  const user = await getCurrentUser();
  const initialUser: MarketplaceUser | null = user
    ? {
        id: user.id,
        email: user.email ?? null,
        name:
          user.user_metadata.full_name ??
          user.user_metadata.name ??
          user.email?.split("@")[0] ??
          "Seller",
        avatarUrl:
          user.user_metadata.avatar_url ?? user.user_metadata.picture ?? null,
      }
    : null;

  return <MarketplaceShell initialUser={initialUser} />;
}
