import API from "./api";
import { optimize } from "../utils/optimizeImage";

// Public catalogue requests only. Never reuse checkout, account or cart data.
const pending = new Map();
const previews = new Map();
const fresh = new Map();
const remember = (map, id, product) => {
  if (!product || String(product._id) !== id) return;
  map.delete(id);
  map.set(id, { product, time: Date.now() });
  if (map.size > 24) map.delete(map.keys().next().value);
};
const recent = (map, id, ms) => {
  const entry = map.get(id);
  return entry && Date.now() - entry.time < ms ? entry.product : null;
};
function request(path) {
  if (!pending.has(path)) {
    const job = API.get(path, { timeout: 12000, publicCatalog: true })
      .then(response => response.data)
      .finally(() => pending.delete(path));
    pending.set(path, job);
  }
  return pending.get(path);
}
export const preview = id => recent(fresh, id, 4000) || recent(previews, id, 60000);
export const related = id => request("/api/products/related/" + encodeURIComponent(id));
export const listProducts = () => request("/api/products");
export const listMenswear = () => request("/api/products/men");
export async function loadProduct(id) {
  const hit = recent(fresh, id, 4000);
  if (hit) return hit;
  const product = await request("/api/products/" + encodeURIComponent(id));
  if (!product || String(product._id) !== id) throw new Error("Unexpected product");
  remember(fresh, id, product);
  remember(previews, id, product);
  return product;
}
export function prepareProduct(product, intent = false) {
  const id = String(product._id);
  remember(previews, id, product);
  if (!intent && (navigator.connection?.saveData || /2g/.test(navigator.connection?.effectiveType))) return;
  loadProduct(id).catch(() => {}); // Navigation retries failed speculative requests.
  if (intent && product.images?.[0] && !navigator.connection?.saveData) {
    const image = new Image();
    image.src = optimize(product.images[0], 900);
  }
}
