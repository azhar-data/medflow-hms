"use client";

import React, { useId } from "react";

interface FieldProps {
  label?: string;
  error?: string;
  helperText?: string;
  required?: boolean;
  id?: string;
}

interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement>, FieldProps {
  leftIcon?: React.ReactNode;
}

/**
 * Reusable text/number/date input with label, icon slot, and validation error.
 */
export function Input({
  label,
  error,
  helperText,
  required,
  leftIcon,
  id,
  className = "",
  ...props
}: InputProps) {
  const generatedId = useId();
  const inputId = id || generatedId;
  return (
    <div className="space-y-1.5">
      {label && (
        <label
          htmlFor={inputId}
          className="block text-xs font-medium text-slate-700"
        >
          {label}
          {required && <span className="text-red-600 ml-0.5">*</span>}
        </label>
      )}
      <div className="relative">
        {leftIcon && (
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
            {leftIcon}
          </span>
        )}
        <input
          id={inputId}
          required={required}
          aria-invalid={Boolean(error)}
          className={`w-full ${leftIcon ? "pl-9" : "px-3"} pr-3 py-2 rounded-lg border text-sm text-[#0F172A] bg-white placeholder:text-slate-400 transition focus:outline-none focus:ring-2 ${
            error
              ? "border-red-500 focus:ring-red-500/20 focus:border-red-600"
              : "border-slate-200 focus:ring-[#0F766E]/20 focus:border-[#0F766E]"
          } ${className}`}
          {...props}
        />
      </div>
      {error && (
        <p role="alert" className="text-xs font-medium text-red-600">
          {error}
        </p>
      )}
      {!error && helperText && (
        <p className="text-xs text-slate-500">{helperText}</p>
      )}
    </div>
  );
}

interface SelectProps
  extends React.SelectHTMLAttributes<HTMLSelectElement>, FieldProps {
  options?: { value: string; label: string }[];
}

/**
 * Reusable select dropdown with consistent styling and validation error support.
 */
export function Select({
  label,
  error,
  helperText,
  required,
  id,
  className = "",
  children,
  options,
  ...props
}: SelectProps) {
  const generatedId = useId();
  const selectId = id || generatedId;
  return (
    <div className="space-y-1.5">
      {label && (
        <label
          htmlFor={selectId}
          className="block text-xs font-medium text-slate-700"
        >
          {label}
          {required && <span className="text-red-600 ml-0.5">*</span>}
        </label>
      )}
      <select
        id={selectId}
        required={required}
        aria-invalid={Boolean(error)}
        className={`w-full px-3 py-2 rounded-lg border text-sm text-[#0F172A] bg-white transition focus:outline-none focus:ring-2 ${
          error
            ? "border-red-500 focus:ring-red-500/20 focus:border-red-600"
            : "border-slate-200 focus:ring-[#0F766E]/20 focus:border-[#0F766E]"
        } ${className}`}
        {...props}
      >
        {options?.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
        {children}
      </select>
      {error && (
        <p role="alert" className="text-xs font-medium text-red-600">
          {error}
        </p>
      )}
      {!error && helperText && (
        <p className="text-xs text-slate-500">{helperText}</p>
      )}
    </div>
  );
}

interface TextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement>, FieldProps {}

/**
 * Reusable textarea with label and inline validation error support.
 */
export function Textarea({
  label,
  error,
  helperText,
  required,
  id,
  className = "",
  ...props
}: TextareaProps) {
  const generatedId = useId();
  const areaId = id || generatedId;
  return (
    <div className="space-y-1.5">
      {label && (
        <label
          htmlFor={areaId}
          className="block text-xs font-medium text-slate-700"
        >
          {label}
          {required && <span className="text-red-600 ml-0.5">*</span>}
        </label>
      )}
      <textarea
        id={areaId}
        required={required}
        aria-invalid={Boolean(error)}
        className={`w-full px-3 py-2 rounded-lg border text-sm text-[#0F172A] bg-white placeholder:text-slate-400 transition focus:outline-none focus:ring-2 ${
          error
            ? "border-red-500 focus:ring-red-500/20 focus:border-red-600"
            : "border-slate-200 focus:ring-[#0F766E]/20 focus:border-[#0F766E]"
        } ${className}`}
        {...props}
      />
      {error && (
        <p role="alert" className="text-xs font-medium text-red-600">
          {error}
        </p>
      )}
      {!error && helperText && (
        <p className="text-xs text-slate-500">{helperText}</p>
      )}
    </div>
  );
}
