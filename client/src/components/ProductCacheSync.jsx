import { useEffect } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { PRODUCT_CHANGE_KEY, refreshProducts } from '../utils/productCache';

export default function ProductCacheSync() {
  const queryClient = useQueryClient();
  useEffect(() => {
    const onStorage = (event) => {
      if (event.key === PRODUCT_CHANGE_KEY) void refreshProducts(queryClient);
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, [queryClient]);
  return null;
}
