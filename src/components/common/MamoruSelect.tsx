import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";

export interface MamoruSelectOption<T extends string | number> {
  value: T;
  label: string;
}

interface MamoruSelectProps<T extends string | number> {
  id?: string;
  value: T;
  options: Array<MamoruSelectOption<T>>;
  onChange: (value: T) => void;
  placeholder?: string;
}

export function MamoruSelect<T extends string | number>({
  id,
  value,
  options,
  onChange,
  placeholder = "Pilih...",
}: MamoruSelectProps<T>) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const selectedOption = options.find((opt) => opt.value === value);

  useEffect(() => {
    function handleOutsideClick(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    }

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  return (
    <div ref={containerRef} className="relative">
      <button
        id={id}
        type="button"
        aria-haspopup="listbox"
        aria-expanded={isOpen}
        onClick={() => setIsOpen((prev) => !prev)}
        className={`flex w-full items-center justify-between rounded-2xl border-2 bg-white px-4 py-3 text-left text-sm font-semibold text-mamoru-ink transition focus:outline-none ${
          isOpen
            ? "border-mamoru-sky ring-4 ring-sky-100"
            : "border-slate-200 hover:border-slate-300"
        }`}
      >
        <span className="truncate">
          {selectedOption ? selectedOption.label : placeholder}
        </span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-slate-400 transition-transform duration-200 ${
            isOpen ? "rotate-180 text-mamoru-sky" : ""
          }`}
        />
      </button>

      {isOpen && (
        <div
          role="listbox"
          className="absolute left-0 right-0 z-50 mt-2 overflow-hidden rounded-2xl border-2 border-sky-100 bg-white p-1.5 shadow-[0_14px_32px_rgba(15,23,42,0.12)]"
        >
          {options.map((option) => {
            const isSelected = option.value === value;
            return (
              <button
                key={String(option.value)}
                type="button"
                role="option"
                aria-selected={isSelected}
                onClick={() => {
                  onChange(option.value);
                  setIsOpen(false);
                }}
                className={`flex w-full items-center justify-between rounded-xl px-3.5 py-2.5 text-left text-sm font-semibold transition ${
                  isSelected
                    ? "bg-sky-50 text-mamoru-sky"
                    : "text-mamoru-ink hover:bg-slate-50"
                }`}
              >
                <span>{option.label}</span>
                {isSelected && <Check className="h-4 w-4 text-mamoru-sky" />}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
