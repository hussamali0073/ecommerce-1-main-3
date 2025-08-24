"use client";

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from "react";

type PaymentMethodsContextType = {
  availablePaymentMethods: {
    knet: boolean;
    visa: boolean;
    knetFull: boolean;
    visaFull: boolean;
  };
  setAvailablePaymentMethods: React.Dispatch<
    React.SetStateAction<{
      knet: boolean;
      visa: boolean;
      knetFull: boolean;
      visaFull: boolean;
    }>
  >;
  loading: boolean;
  error: string | null;
};

const defaultContext: PaymentMethodsContextType = {
  availablePaymentMethods: {
    knet: true,
    visa: true,
    knetFull: true,
    visaFull: true,
  },
  setAvailablePaymentMethods: () => {},
  loading: true,
  error: null,
};

const PaymentMethodsContext =
  createContext<PaymentMethodsContextType>(defaultContext);

export const usePaymentMethods = () => useContext(PaymentMethodsContext);

export const PaymentMethodsProvider = ({
  children,
}: {
  children: ReactNode;
}) => {
  const [availablePaymentMethods, setAvailablePaymentMethods] = useState({
    knet: true,
    visa: true,
    knetFull: true,
    visaFull: true,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchPaymentMethods = async () => {
      try {
        setLoading(true);
        const response = await fetch("/api/settings/payment-methods");
        if (response.ok) {
          const data = await response.json();
          setAvailablePaymentMethods({
            knet: data.knet !== false,
            visa: data.visa !== false,
            knetFull: data.knetFull !== false,
            visaFull: data.visaFull !== false,
          });
        } else {
          setError("Failed to fetch payment methods");
        }
      } catch (error) {
        console.error("Error fetching payment methods:", error);
        setError("An error occurred while fetching payment methods");
      } finally {
        setLoading(false);
      }
    };

    fetchPaymentMethods();
  }, []);

  const value = {
    availablePaymentMethods,
    setAvailablePaymentMethods,
    loading,
    error,
  };

  return (
    <PaymentMethodsContext.Provider value={value}>
      {children}
    </PaymentMethodsContext.Provider>
  );
};

export default PaymentMethodsContext;
