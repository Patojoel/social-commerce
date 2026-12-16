import { useAppSelector } from "@/app/store/hooks";
import { useI8nConverter } from "@/lib/i8n/hooks/useI8nConverter";
import { ProductSelector } from "../../slices/ProductsSelectors";

export const ProductsPageView = () => {
  const { formatMessage } = useI8nConverter();
  const products = useAppSelector(ProductSelector.selectAllProducts);
  const isLoading = useAppSelector(ProductSelector.selectProductsLoading);
  if (isLoading) {
    return <div>{formatMessage({ id: "products.loading" })}</div>;
  }

  return (
    <div>
      <h1>{formatMessage({ id: "products.title" })}</h1>

      <ul>
        {products.map((product) => (
          <li key={product.id}>
            {product.name} — {product.price} {product.currency}
          </li>
        ))}
      </ul>
    </div>
  );
};
