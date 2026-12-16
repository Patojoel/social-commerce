import { useAppSelector } from "@/app/store/hooks";
import { ProductSelector } from "../../slices/ProductsSelectors";

export const ProductsPageView = () => {
  const products = useAppSelector(ProductSelector.selectAllProducts);
  const isLoading = useAppSelector(ProductSelector.selectProductsLoading);
  if (isLoading) {
    return <div>Chargement des produits...</div>;
  }

  return (
    <div>
      <h1>Mes produits</h1>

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
