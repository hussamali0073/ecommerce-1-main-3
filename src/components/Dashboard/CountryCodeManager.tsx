import React, { useState, useEffect } from "react";
import { Switch } from "@/components/ui/switch";
import { useToast } from "@/components/ui/use-toast";
import { Button } from "@/components/ui/button";

type CountryCode = {
  name: string;
  code: string;
  flag: string;
  phoneCode: string;
  maxLength: number;
  isActive: boolean;
};

const CountryCodeManager = () => {
  const [countryCodes, setCountryCodes] = useState<CountryCode[]>([]);
  const [tempCountryCodes, setTempCountryCodes] = useState<CountryCode[]>([]);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    fetchCountryCodes();
  }, []);

  const fetchCountryCodes = async () => {
    try {
      const response = await fetch("/api/settings/country-codes");
      if (!response.ok) {
        throw new Error("Failed to fetch country codes");
      }
      const data = await response.json();
      setCountryCodes(data.countryCodes);
      setTempCountryCodes(data.countryCodes);
    } catch (error) {
      console.error("Error fetching country codes:", error);
      toast({
        title: "Error",
        description: "Failed to fetch country codes",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleCountryCodeToggle = (code: string, isActive: boolean) => {
    const updatedCountryCodes = tempCountryCodes.map((country) =>
      country.code === code ? { ...country, isActive } : country
    );
    setTempCountryCodes(updatedCountryCodes);
  };

  const handleApplyChanges = async () => {
    try {
      setUpdating(true);
      const response = await fetch("/api/settings/country-codes", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          countryCodes: tempCountryCodes,
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to update country codes");
      }

      setCountryCodes(tempCountryCodes);
      toast({
        title: "Success",
        description: "Country codes updated successfully",
      });
    } catch (error) {
      console.error("Error updating country codes:", error);
      toast({
        title: "Error",
        description: "Failed to update country codes",
        variant: "destructive",
      });
    } finally {
      setUpdating(false);
    }
  };

  const handleCancelChanges = () => {
    setTempCountryCodes(countryCodes);
    toast({
      title: "Cancelled",
      description: "Changes have been cancelled",
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[100px]">
        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-gray-900"></div>
      </div>
    );
  }

  const hasChanges =
    JSON.stringify(countryCodes) !== JSON.stringify(tempCountryCodes);

  return (
    <div className="space-y-4">
      <h3 className="text-lg font-medium">Country Codes</h3>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {tempCountryCodes.map((country) => (
          <div
            key={country.code}
            className="flex items-center justify-between p-4 bg-white rounded-lg shadow"
          >
            <div className="flex items-center space-x-3">
              <span className="text-2xl">{country.flag}</span>
              <div>
                <p className="font-medium">{country.name}</p>
                <p className="text-sm text-gray-500">+{country.phoneCode}</p>
              </div>
            </div>
            <Switch
              checked={country.isActive}
              onCheckedChange={(checked) =>
                handleCountryCodeToggle(country.code, checked)
              }
              disabled={updating}
            />
          </div>
        ))}
      </div>

      {hasChanges && (
        <div className="flex justify-end space-x-2 mt-4">
          <Button
            variant="outline"
            onClick={handleCancelChanges}
            disabled={updating}
          >
            Cancel
          </Button>
          <Button onClick={handleApplyChanges} disabled={updating}>
            {updating ? "Applying..." : "Apply Changes"}
          </Button>
        </div>
      )}
    </div>
  );
};

export default CountryCodeManager;
