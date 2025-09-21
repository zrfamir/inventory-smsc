
// Desktop-optimized connectivity hook - always returns true for local storage
export const useRealtimeInventory = () => {
  return { isConnected: true };
};
