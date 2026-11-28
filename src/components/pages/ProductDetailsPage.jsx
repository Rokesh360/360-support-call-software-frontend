import { useParams } from "react-router";

const ProductDetailsPage = () => {
  const { id } = useParams();

  return (
    <main className="mx-auto w-full max-w-5xl px-6 py-16">
      <h1 className="text-3xl font-semibold">Product</h1>
      <p className="mt-4 text-zinc-600">Product ID: {id}</p>
    </main>
  );
};

export default ProductDetailsPage;
