import axios, { type AxiosRequestConfig } from "axios";

export type Product = {
  id: string;
  name: string;
  category: string;
  priceCents: number;
  image: string;
};

export type CartEntry = { id: string; quantity: number };

export const fallbackProducts: Product[] = [
  { id: "arc-headphones", name: "Arc Headphones", category: "Audio", priceCents: 12900, image: "/assets/product-headphones.png" },
  { id: "day-bottle", name: "Day Bottle", category: "Hydration", priceCents: 3800, image: "/assets/product-bottle.png" },
  { id: "field-pack", name: "Field Pack", category: "Carry", priceCents: 9400, image: "/assets/product-backpack.png" },
  { id: "tempo-runner", name: "Tempo Runner", category: "Footwear", priceCents: 11200, image: "/assets/product-sneaker.png" },
];

export const freeShippingThreshold = 7500;
export const cartStorageKey = "north-pine-cart";
const currency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
export const money = (cents: number) => currency.format(cents / 100);

export function readCart(): CartEntry[] {
  try {
    const entries: unknown = JSON.parse(localStorage.getItem(cartStorageKey) ?? "[]");
    if (!Array.isArray(entries)) return [];
    const quantities = new Map<string, number>();
    for (const entry of entries) {
      if (typeof entry?.id === "string" && Number.isInteger(entry.quantity) && entry.quantity > 0) {
        quantities.set(entry.id, Math.min(20, entry.quantity));
      }
    }
    return Array.from(quantities, ([id, quantity]) => ({ id, quantity }));
  } catch {
    return [];
  }
}

export function calculateCart(entries: CartEntry[], products: Product[]) {
  const catalog = new Map(products.map((product) => [product.id, product]));
  const items = entries.flatMap(({ id, quantity }) => {
    const product = catalog.get(id);
    return product ? [{ ...product, quantity }] : [];
  });
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotalCents = items.reduce((sum, item) => sum + item.priceCents * item.quantity, 0);
  const shippingCents = subtotalCents === 0 || subtotalCents >= freeShippingThreshold ? 0 : 750;
  const taxCents = Math.round(subtotalCents * 0.08);
  return { items, itemCount, subtotalCents, shippingCents, taxCents, totalCents: subtotalCents + shippingCents + taxCents };
}

export type Cart = ReturnType<typeof calculateCart>;

export async function request<T>(path: string, options?: AxiosRequestConfig): Promise<T> {
  try {
    const { data } = await axios.request<T>({ ...options, url: path, responseType: "json" });
    if (!data || typeof data !== "object") throw new Error("Invalid store API response.");
    return data;
  } catch (error) {
    if (!axios.isAxiosError(error) || axios.isCancel(error)) throw error;
    throw new Error(error.response?.data?.error || "The store API could not complete that request.");
  }
}
