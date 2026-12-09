export const PRODUCT_CHANGE_KEY = 'tempora:products-updated';

export const refreshProducts = (queryClient) => Promise.all([
  queryClient.invalidateQueries({ queryKey: ['products'] }),
  queryClient.invalidateQueries({ queryKey: ['product'] })
]);

export const syncProductChange = async (queryClient, { product, deletedId }) => {
  // Discard reads started before the mutation so they cannot restore old data.
  await Promise.all([
    queryClient.cancelQueries({ queryKey: ['products'] }),
    queryClient.cancelQueries({ queryKey: ['product'] })
  ]);

  queryClient.setQueryData(['products'], (previous) => {
    if (!previous) return previous;
    if (deletedId) return previous.filter((item) => item._id !== deletedId);
    const exists = previous.some((item) => item._id === product._id);
    return exists
      ? previous.map((item) => item._id === product._id ? product : item)
      : [product, ...previous];
  });
  queryClient.setQueryData(['product', deletedId || product._id], deletedId ? null : product);

  try {
    // Other tabs have separate QueryClients. Send only a refresh notification.
    window.localStorage.setItem(PRODUCT_CHANGE_KEY, `${Date.now()}-${Math.random()}`);
  } catch {
    // Storage restrictions must not turn a successful save into an error.
  }
  await refreshProducts(queryClient);
};
