import { getLiveCatalogSnapshot } from "@/lib/catalog-data";
import { CommerceHub } from "@/components/commerce/CommerceHub";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const snapshot = await getLiveCatalogSnapshot();

  return (
    <CommerceHub
      settings={snapshot.settings}
      gadgets={snapshot.gadgets}
      automobiles={snapshot.automobiles}
      dataSource={snapshot.source}
    />
  );
}
