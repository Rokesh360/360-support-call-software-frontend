export default function Input({ className = "", ...props }) {
  return (
    <input
      className={`w-full rounded-md border border-zinc-300 px-3 py-2 outline-none focus:border-blue-700 ${className}`}
      {...props}
    />
  );
}
