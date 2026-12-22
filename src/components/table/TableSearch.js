import { useEffect, useRef, useState } from 'react';
import { Search, X } from 'lucide-react';

/**
 * Controlled-from-outside search box for tables.
 * Debounces internally so parent only gets settled values —
 * saves you from re-firing API calls / filters on every keystroke.
 *
 * value / onChange are the DEBOUNCED value the parent cares about.
 * If you need the raw keystrokes too, that's `rawValue` (rarely needed).
 *
 * Deliberately does NOT import hooks/useDebounce — a mismatched
 * default/named export there caused "is not a function" crashes.
 * The debounce is inlined below with a plain setTimeout/useEffect;
 * if you'd rather use your real hook, confirm it's a genuine
 * `export default function useDebounce(value, delay)` before swapping.
 */
export default function TableSearch({
  value = '',
  onChange,
  placeholder = 'Search...',
  delay = 400,
  className = '',
}) {
  const [rawValue, setRawValue] = useState(value);
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  // keep local state in sync if parent resets value externally (e.g. "Clear filters")
  useEffect(() => {
    setRawValue(value);
  }, [value]);

  // Inline debounce: wait `delay` ms after the last keystroke, then
  // notify the parent. Clearing the timeout on every change/unmount is
  // what makes this a debounce rather than a delayed call on every key.
  useEffect(() => {
    const timeout = setTimeout(() => {
      if (rawValue !== value) {
        onChangeRef.current?.(rawValue);
      }
    }, delay);
    return () => clearTimeout(timeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rawValue, delay]);

  return (
    <div className={`relative ${className}`}>
      <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
      <input
        type="text"
        value={rawValue}
        onChange={(e) => setRawValue(e.target.value)}
        placeholder={placeholder}
        className="w-full rounded-lg border border-gray-200 bg-white py-2 pl-9 pr-8 text-sm text-gray-700 outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
      />
      {rawValue && (
        <button
          type="button"
          onClick={() => setRawValue('')}
          className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
          aria-label="Clear search"
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  );
}