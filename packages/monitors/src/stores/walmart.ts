import { Product } from "@masterball/shared";
import { BaseMonitor } from "../base/monitor";
import { getStealthContext } from "../browser";

const QUERY_HASH =
  "71dabccad0e474ee355c8a253f440b665afc086d5454e6507d87eba86e677cab";

interface WalmartConfig {
  itemIds: string[];
  webhookUrl: string;
  pollInterval?: number;
}

export class WalmartMonitor extends BaseMonitor {
  private itemIds: string[];

  constructor(config: WalmartConfig) {
    super("Walmart", config.pollInterval ?? 30000, config.webhookUrl);
    this.itemIds = config.itemIds;
  }

  protected async checkStock(): Promise<Product[]> {
    const inStockProducts: Product[] = [];

    for (const itemId of this.itemIds) {
      try {
        const product = await this.fetchProduct(itemId);
        if (product && product.inStock) {
          inStockProducts.push(product);
        }
      } catch (error) {
        console.error(`[Walmart] Failed to check item ${itemId}:`, error);
      }
    }

    return inStockProducts;
  }

  private async fetchProduct(itemId: string): Promise<Product | null> {
    const context = await getStealthContext();
    const page = await context.newPage();

    try {
      const variables = {
        isMobile: false,
        channel: "WWW",
        tenant: "CA_GLASS",
        iId: itemId,
      };

      const url = `https://www.walmart.ca/orchestra/pdp/graphql/ItemById/${QUERY_HASH}/ip/${itemId}?variables=${encodeURIComponent(JSON.stringify(variables))}`;

      await page.goto("https://www.walmart.ca", {
        waitUntil: "domcontentloaded",
        timeout: 15000,
      });

      const response = await page.evaluate(async (apiUrl: string) => {
        const res = await fetch(apiUrl, {
          headers: {
            accept: "application/json",
            "accept-language": "en-CA",
            "x-o-bu": "WALMART-CA",
            "x-o-mart": "B2C",
            "x-o-platform": "rweb",
            "x-o-ccm": "server",
            "tenant-id": "qxjed8",
            wm_mp: "true",
          },
        });
        return res.json();
      }, url);

      const product = response?.data?.product;

      if (!product) {
        console.warn(`[Walmart] No product data for ${itemId}`);
        return null;
      }

      if (product.sellerType !== "INTERNAL") {
        console.log(`[Walmart] Skipping third-party listing for ${itemId}`);
        return null;
      }

      return {
        id: product.usItemId ?? itemId,
        name: product.name ?? "Unknown Product",
        price: product.priceInfo?.currentPrice?.price ?? 0,
        url: `https://www.walmart.ca${product.canonicalUrl}`,
        store: "walmart",
        inStock: product.availabilityStatus === "IN_STOCK",
        sku: product.upc ?? itemId,
        imageUrl: product.imageInfo?.thumbnailUrl ?? undefined,
        detectedAt: new Date(),
      };
    } finally {
      await page.close();
      await context.close();
    }
  }
}
