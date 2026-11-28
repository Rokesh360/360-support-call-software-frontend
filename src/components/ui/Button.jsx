export default function Button({ children, type = "button", ...props }) {
  return (
    <button
      className="rounded-md bg-blue-700 px-4 py-2 font-medium text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-60"
      type={type}
      {...props}
    >
      {children}
    </button>
  );
}
