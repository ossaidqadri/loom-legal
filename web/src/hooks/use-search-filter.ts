import React, { useState, useMemo, useCallback } from "react";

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
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState("");

  // Debounce search term updates
  const updateDebouncedSearch = useCallback((term: string) => {
    const timeoutId = setTimeout(() => setDebouncedSearchTerm(term), 300);
    return () => clearTimeout(timeoutId);
  }, []);

  React.useEffect(() => {
    const cleanup = updateDebouncedSearch(searchTerm);
    return cleanup;
  }, [searchTerm, updateDebouncedSearch]);

  const filteredData = useMemo(() => {
    let filtered = data.filter(item => {
      // Search functionality
      const matchesSearch = debouncedSearchTerm === "" || searchFields.some(field => {
        const value = item[field];
        if (Array.isArray(value)) {
          return value.some(v => 
            String(v).toLowerCase().includes(debouncedSearchTerm.toLowerCase())
          );
        }
        return String(value).toLowerCase().includes(debouncedSearchTerm.toLowerCase());
      });

      // Filter functionality
      const matchesFilters = filterFields.every(filter => {
        const ALL_VALUES = ['all', 'All Categories', 'All Classifications'];
        if (filter.matchAll || ALL_VALUES.includes(filter.value)) {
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
  }, [data, debouncedSearchTerm, filterFields, sortBy, searchFields]);

  return {
    searchTerm,
    setSearchTerm,
    filteredData,
    totalCount: data.length,
    filteredCount: filteredData.length
  };
}