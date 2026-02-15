import React from 'react';

// Usamos forwardRef para que React Hook Form pueda acceder al elemento DOM
export const Input = React.forwardRef(({ label, type = "text", error, ...props }, ref) => {
  return (
    <div className="flex flex-col gap-1.5 w-full">
      <label className="text-[14px] font-semibold text-gray-700 ml-0.5">
        {label}
      </label>
      <input
        ref={ref}
        type={type}
        className={`
          w-full px-4 py-3 rounded-xl border transition-all duration-200 outline-none
          text-gray-900 bg-white placeholder:text-gray-400
          border-gray-200 shadow-sm
          hover:border-gray-300
          focus:border-[#0284c7] focus:ring-4 focus:ring-[#0284c7]/10
          ${error ? 'border-red-500 focus:border-red-500 focus:ring-red-500/10' : ''}
        `}
        {...props}
      />
      {error && (
        <p className="text-[12px] text-red-600 font-medium mt-1 flex items-center gap-1">
          <span className="w-1.5 h-1.5 bg-red-600 rounded-full inline-block"></span>
          {error.message}
        </p>
      )}
    </div>
  );
});

Input.displayName = "Input";