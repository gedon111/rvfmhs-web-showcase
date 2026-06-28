import { Search } from 'lucide-react'

export default function SearchBar({ value, onChange, placeholder }) {
  return (
    <div className="relative w-full">
      {/* Search Icon */}
      <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted pointer-events-none" />

      {/* Main Search Input */}
      <input
        type="text"
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className="w-full pl-12 pr-4 py-4 rounded-xl border-2 border-muted bg-white font-body text-base text-dark placeholder:text-muted/60 transition-all duration-200 focus:outline-none focus:border-primary focus:ring-4 focus:ring-primary/15 shadow-sm"
      />
    </div>
  )
}
