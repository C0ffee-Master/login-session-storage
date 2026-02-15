export const Button = ({ children, variant = 'primary', ...props }) => {
  const variants = {
    primary: "bg-primary-600 text-white hover:bg-primary-700 focus:ring-primary-600/50",
    ghost: "bg-transparent text-primary-600 hover:bg-primary-50 focus:ring-primary-600/20",
  };

  return (
    <button
      className={`
        px-4 py-2 rounded-md font-semibold text-sm transition-all outline-none focus:ring-4
        disabled:opacity-50 disabled:cursor-not-allowed
        ${variants[variant]}
      `}
      {...props}
    >
      {children}
    </button>
  );
};