export default function ProductCard({ product }) {
  return (
    <article className="rounded-lg border border-zinc-200 p-4">
      <h2 className="font-semibold">{product.name}</h2>
      {product.description ? (
        <p className="mt-2 text-sm text-zinc-600">{product.description}</p>
      ) : null}
    </article>
  );
}
