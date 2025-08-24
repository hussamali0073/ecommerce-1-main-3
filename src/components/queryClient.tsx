"use client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

type Props = {};

const queryClient = new QueryClient();

const QueryClientCustom = ({ children }: { children: React.ReactNode }) => {
  return (
    <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
  );
};

export default QueryClientCustom;
