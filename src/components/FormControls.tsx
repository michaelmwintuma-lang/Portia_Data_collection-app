import React from 'react';

interface FieldWrapperProps {
  label: string;
  required?: boolean;
  hint?: string;
  error?: string;
  children: React.ReactNode;
}

export const FieldWrapper: React.FC<FieldWrapperProps> = ({
  label,
  required,
  hint,
  error,
  children,
}) => (
  <div className="space-y-1.5">
    <label className="block text-sm font-medium text-slate-800">
      {label}
      {required && <span className="text-red-600 ml-1">*</span>}
    </label>
    {hint && <p className="text-xs text-slate-500">{hint}</p>}
    {children}
    {error && <p className="text-xs text-red-600 font-medium">{error}</p>}
  </div>
);

interface SelectFieldProps {
  label: string;
  value: string;
  onChange: (val: string) => void;
  options: string[];
  placeholder?: string;
  required?: boolean;
  hint?: string;
}

export const SelectField: React.FC<SelectFieldProps> = ({
  label,
  value,
  onChange,
  options,
  placeholder = 'Select an option',
  required,
  hint,
}) => (
  <FieldWrapper label={label} required={required} hint={hint}>
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-700/20"
    >
      <option value="">{placeholder}</option>
      {options.map((opt) => (
        <option key={opt} value={opt}>
          {opt}
        </option>
      ))}
    </select>
  </FieldWrapper>
);

interface RadioGroupProps {
  label: string;
  name: string;
  value: string;
  onChange: (val: string) => void;
  options: string[];
  required?: boolean;
  hint?: string;
  inline?: boolean;
}

export const RadioGroup: React.FC<RadioGroupProps> = ({
  label,
  name,
  value,
  onChange,
  options,
  required,
  hint,
  inline = false,
}) => (
  <FieldWrapper label={label} required={required} hint={hint}>
    <div className={inline ? 'flex flex-wrap gap-3 pt-1' : 'space-y-2 pt-1'}>
      {options.map((opt) => (
        <label
          key={opt}
          className={`flex items-center gap-2.5 rounded-lg border px-3 py-2 text-sm cursor-pointer transition-colors ${
            value === opt
              ? 'border-emerald-700 bg-emerald-50 text-emerald-950 font-medium'
              : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
          }`}
        >
          <input
            type="radio"
            name={name}
            value={opt}
            checked={value === opt}
            onChange={() => onChange(opt)}
            className="h-4 w-4 text-emerald-700 focus:ring-emerald-700"
          />
          <span>{opt}</span>
        </label>
      ))}
    </div>
  </FieldWrapper>
);

interface RatingGridProps {
  items: { key: string; text: string }[];
  options: string[];
  values: Record<string, string>;
  onChange: (key: string, val: string) => void;
}

export const RatingGrid: React.FC<RatingGridProps> = ({
  items,
  options,
  values,
  onChange,
}) => (
  <div className="space-y-4">
    {/* Desktop compact table */}
    <div className="hidden md:block overflow-x-auto rounded-xl border border-slate-200">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="bg-slate-100 border-b border-slate-200">
            <th className="p-3 text-xs font-semibold text-slate-700 w-2/5">Statement / Item</th>
            {options.map((opt) => (
              <th key={opt} className="p-2 text-center text-xs font-semibold text-slate-700">
                {opt}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-200 bg-white">
          {items.map((item) => (
            <tr key={item.key} className="hover:bg-slate-50/70">
              <td className="p-3 text-sm text-slate-800">{item.text}</td>
              {options.map((opt) => (
                <td key={opt} className="p-2 text-center">
                  <input
                    type="radio"
                    name={`grid-${item.key}`}
                    checked={values[item.key] === opt}
                    onChange={() => onChange(item.key, opt)}
                    aria-label={`${item.text} - ${opt}`}
                    className="h-4 w-4 text-emerald-700 focus:ring-emerald-700 cursor-pointer"
                  />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>

    {/* Mobile stacked cards */}
    <div className="md:hidden space-y-4">
      {items.map((item) => (
        <div key={item.key} className="rounded-xl border border-slate-200 bg-white p-4 space-y-3">
          <p className="text-sm font-medium text-slate-800">{item.text}</p>
          <div className="grid grid-cols-2 gap-2">
            {options.map((opt) => (
              <label
                key={opt}
                className={`flex items-center gap-2 rounded-lg border px-2.5 py-2 text-xs cursor-pointer ${
                  values[item.key] === opt
                    ? 'border-emerald-700 bg-emerald-50 text-emerald-950 font-medium'
                    : 'border-slate-200 text-slate-700'
                }`}
              >
                <input
                  type="radio"
                  name={`mobile-grid-${item.key}`}
                  checked={values[item.key] === opt}
                  onChange={() => onChange(item.key, opt)}
                  className="h-3.5 w-3.5 text-emerald-700"
                />
                <span>{opt}</span>
              </label>
            ))}
          </div>
        </div>
      ))}
    </div>
  </div>
);

interface ProgressBarProps {
  currentStep: number;
  totalSteps: number;
  stepTitle: string;
}

export const ProgressBar: React.FC<ProgressBarProps> = ({
  currentStep,
  totalSteps,
  stepTitle,
}) => {
  const pct = Math.round(((currentStep + 1) / totalSteps) * 100);
  return (
    <div className="mb-6">
      <div className="flex items-center justify-between text-xs font-medium text-slate-600 mb-1.5">
        <span>
          Section {currentStep + 1} of {totalSteps}: <strong className="text-slate-900">{stepTitle}</strong>
        </span>
        <span>{pct}%</span>
      </div>
      <div className="h-2 w-full rounded-full bg-slate-200 overflow-hidden">
        <div
          className="h-full bg-emerald-700 transition-all duration-300"
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
};
