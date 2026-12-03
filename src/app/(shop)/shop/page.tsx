import type { Metadata } from "next";
import { EmptyState } from "@/components/shop/EmptyState";
import { InfiniteProductGrid } from "@/components/shop/InfiniteProductGrid";
import { ShopFilters } from "@/components/shop/ShopFilters";
import { availableSizes, filterProducts, getBrands, getCategories, getPublishedProducts, parseShopQuery } from "@/lib/catalog";
import type { Product } from "@/lib/types";

export const metadata: Metadata = {
  title: "Shop alles",
  description: "Alle luxe mode, designerkleding en premium streetwear van NOIR FASHION op één pagina. Filter op merk, categorie, maat en prijs.",
  alternates: { canonical: "/shop" },
};

// Keeps the page light: the grid only needs the first two photos and no long description.
const slim = (p: Product): Product => ({ ...p, description: null, images: p.images.slice(0, 2) });

export default async function ShopAllPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const query = parseShopQuery(await searchParams);
  const [products, brands, categories] = await Promise.all([getPublishedProducts(), getBrands(), getCategories()]);
  const list = filterProducts(products, query);

  const brandOpts = brands
    .map((b) => ({ value: b.slug, label: b.name, count: products.filter((p) => p.brand?.id === b.id).length }))
    .filter((b) => b.count > 0);
  const catOpts = categories
    .map((c) => ({ value: c.slug, label: c.name, count: products.filter((p) => p.category?.id === c.id).length }))
    .filter((c) => c.count > 0);

  return (
    <div className="container-luxe py-14 md:py-20">
      <header className="mb-12 max-w-2xl">
        <p className="eyebrow">NOIR FASHION</p>
        <h1 className="heading-display mt-4 text-5xl md:text-6xl">Shop alles</h1>
        <p className="mt-5 text-sm leading-relaxed text-brown">
          Alle items van alle merken op één plek. Scroll om de hele collectie te ontdekken, of verfijn met de filters.
        </p>
      </header>

      {products.length === 0 ? (
        <EmptyState title="De collectie wordt samengesteld" text="Er zijn nog geen producten online. Kom binnenkort terug voor de eerste stukken." href="/merken" cta="Bekijk de merken" />
      ) : (
        <ShopFilters basePath="/shop" query={query} brands={brandOpts} categories={catOpts}
          sizes={availableSizes(products)} total={list.length}>
          {list.length > 0 ? (
            // key: starts again at the top of the list whenever a filter or sorting changes
            <InfiniteProductGrid key={JSON.stringify(query)} products={list.map(slim)} />
          ) : (
            <EmptyState title="Geen items gevonden" text="Pas je filters aan of wis ze." href="/shop" cta="Filters wissen" />
          )}
        </ShopFilters>
      )}
    </div>
  );
}
