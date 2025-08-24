import React, { useId } from "react";
import { ChevronDown } from "lucide-react";

interface SelectOption {
  value: string;
  label: string;
}

interface SelectProps {
  value: string;
  onValueChange: (value: string) => void;
  placeholder?: string;
  options: SelectOption[];
  className?: string;
  disabled?: boolean;
}

const Select: React.FC<SelectProps> = ({
  value,
  onValueChange,
  placeholder = "Select an option",
  options,
  className = "",
  disabled = false,
}) => {
  const id = useId();

  return (
    <div className="relative w-full">
      <select
        id={id}
        value={value}
        onChange={(e) => onValueChange(e.target.value)}
        disabled={disabled}
        className={`flex h-10 w-full appearance-none rounded-md border border-gray-300 bg-white px-3 py-2 pr-8 text-sm focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-200 disabled:cursor-not-allowed disabled:opacity-50 ${className}`}
      >
        {placeholder && <option value="">{placeholder}</option>}
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-500" />
    </div>
  );
};

// For compatibility with existing code that uses the shadcn/ui pattern
const SelectTrigger: React.FC<{
  children: React.ReactNode;
  className?: string;
}> = ({ children }) => {
  return <>{children}</>;
};

const SelectValue: React.FC<{ placeholder?: string }> = ({ placeholder }) => {
  return <>{placeholder}</>;
};

const SelectContent: React.FC<{
  children: React.ReactNode;
  className?: string;
}> = ({ children }) => {
  return <>{children}</>;
};

const SelectItem: React.FC<{
  value: string;
  children: React.ReactNode;
  className?: string;
}> = ({ value, children }) => {
  return <>{children}</>;
};

export { Select, SelectTrigger, SelectValue, SelectContent, SelectItem };
