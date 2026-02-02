import { QueryClient } from "@tanstack/react-query";

// Simplified query client for client-side only app
// No backend API calls needed
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchInterval: false,
      refetchOnWindowFocus: false,
      staleTime: Infinity,
      retry: false,
    },
    mutations: {
      retry: false,
    },
  },
});
