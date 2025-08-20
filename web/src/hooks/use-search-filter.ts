import { useState, useMemo } from "react";

export interface UseSearchFilterProps<T> {
  data: T[];
  searchFields: (keyof T)[];
  filterFields?: {
    key: keyof T;
    value: string;
    matchAll?: boolean;
  }[];
  sortBy?: {
    key: keyof T;
    direction: 'asc' | 'desc';
    type?: 'string' | 'number' | 'date';
  };
}

export function useSearchFilter<T>({
  data,
  searchFields,
  filterFields = [],
  sortBy
}: UseSearchFilterProps<T>) {
  const [searchTerm, setSearchTerm] = useState("");

  const filteredData = useMemo(() => {
    let filtered = data.filter(item => {
      // Search functionality
      const matchesSearch = searchTerm === "" || searchFields.some(field => {
        const value = item[field];
        if (Array.isArray(value)) {
          return value.some(v => 
            String(v).toLowerCase().includes(searchTerm.toLowerCase())
          );
        }
        return String(value).toLowerCase().includes(searchTerm.toLowerCase());
      });

      // Filter functionality
      const matchesFilters = filterFields.every(filter => {
        if (filter.matchAll || filter.value === "all" || filter.value === "All Categories" || filter.value === "All Classifications") {
          return true;
        }
        return String(item[filter.key]) === filter.value;
      });

      return matchesSearch && matchesFilters;
    });

    // Sort functionality
    if (sortBy) {
      filtered.sort((a, b) => {
        const aVal = a[sortBy.key];
        const bVal = b[sortBy.key];
        
        let comparison = 0;
        
        if (sortBy.type === 'number') {
          comparison = Number(aVal) - Number(bVal);
        } else if (sortBy.type === 'date') {
          comparison = new Date(String(aVal)).getTime() - new Date(String(bVal)).getTime();
        } else {
          comparison = String(aVal).localeCompare(String(bVal));
        }
        
        return sortBy.direction === 'desc' ? -comparison : comparison;
      });
    }

    return filtered;
  }, [data, searchTerm, filterFields, sortBy, searchFields]);

  return {
    searchTerm,
    setSearchTerm,
    filteredData,
    totalCount: data.length,
    filteredCount: filteredData.length
  };
}