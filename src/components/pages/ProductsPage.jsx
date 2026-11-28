import ProductCard from "@/components/ProductCard";
import Loader from "@/components/ui/Loader";
import { useProducts } from "@/hooks/api/useProducts";

const ProductsPage = () => {
  const { products, error, isLoading } = useProducts();

  return (
    <main className="mx-auto w-full max-w-5xl px-6 py-16">
      <h1 className="text-3xl font-semibold">Products</h1>
      {error ? (
        <p className="mt-4 text-red-700" role="alert">{error.message}</p>
      ) : isLoading ? (
        <Loader className="mt-4" label="Loading products…" size="small" />
      ) : products.length ? (
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {products.map((product) => <ProductCard key={product.id} product={product} />)}
        </div>
      ) : (
        <p className="mt-4 text-zinc-600">No products found.</p>
      )}
    </main>
  );
};

export default ProductsPage;
