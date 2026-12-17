import { useAppSelector } from "@/app/store/hooks";
import { Button } from "@/components/ui/button";
import { useI8nConverter } from "@/lib/i8n/hooks/useI8nConverter";
import { ProductSelector } from "../../slices/ProductsSelectors";
import { useGetAllProductsQuery } from "../api/productsApi";

export const ProductsPageView = () => {
  const { formatMessage } = useI8nConverter();
  const criteria = useAppSelector(ProductSelector.selectListCriteria);
  const { data, isLoading, isFetching, isError, refetch } =
    useGetAllProductsQuery(criteria);

  if (isLoading) {
    return <div>{formatMessage({ id: "products.loading" })}</div>;
  }

  if (isError) {
    return (
      <div role="alert">
        <p>{formatMessage({ id: "products.error" })}</p>
        <Button disabled={isFetching} onClick={() => void refetch()}>
          {formatMessage({ id: "products.retry" })}
        </Button>
      </div>
    );
  }

  const products = data?.products ?? [];

  return (
    <div>
      <h1>{formatMessage({ id: "products.title" })}</h1>

      {products.length === 0 ? (
        <p>{formatMessage({ id: "products.empty" })}</p>
      ) : (
        <ul>
          {products.map((product) => (
            <li key={product.id}>
              {product.name} — {product.price} {product.currency}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};
