"use client";
import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Switch } from "@/components/ui/switch";
import CloudinaryUpload from "@/components/CloudinaryUpload";
import CurrencyManager from "@/components/Dashboard/CurrencyManager";
import CountryCodeManager from "@/components/Dashboard/CountryCodeManager";
import UserManagement from "@/components/Dashboard/UserManagement";
import ThemeColorPicker from "@/components/Dashboard/ThemeColorPicker";
import LanguageManager from "@/components/Dashboard/LanguageManager";

export default function SettingsPage() {
  const [user, setUser] = useState({
    id: "",
    name: "",
    email: "",
    role: "admin",
  });
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [passwordError, setPasswordError] = useState("");
  const [passwordSuccess, setPasswordSuccess] = useState("");
  const [paymentMethods, setPaymentMethods] = useState({
    knet: true,
    visa: true,
    visaFull: true,
    knetFull: true,
    otp46: false,
  });
  const [paymentMethodsSuccess, setPaymentMethodsSuccess] = useState("");
  const [paymentMethodsError, setPaymentMethodsError] = useState("");
  const [logo, setLogo] = useState("/images/logo.png");
  const [logoSuccess, setLogoSuccess] = useState("");
  const [logoError, setLogoError] = useState("");
  const [siteName, setSiteName] = useState("My E-Commerce Store");
  const [siteNameArabic, setSiteNameArabic] = useState("بيت الكويت");
  const [contactEmail, setContactEmail] = useState("");
  const [contactPhone, setContactPhone] = useState("");
  const [siteInfoSuccess, setSiteInfoSuccess] = useState("");
  const [siteInfoError, setSiteInfoError] = useState("");
  const [excludeSaudi, setExcludeSaudi] = useState(true);
  const [siteDescription, setSiteDescription] = useState("");
  const [banner, setBanner] = useState("");
  const [cashOrCard, setCashOrCard] = useState(false);
  const [fullPayment, setFullPayment] = useState({
    full: true,
    partial: true,
  });
  const [fullPaymentSuccess, setFullPaymentSuccess] = useState("");
  const [fullPaymentError, setFullPaymentError] = useState("");
  const [productsCart, setProductsCart] = useState(false);
  const [sameDayDelivery, setSameDayDelivery] = useState("");
  const [sameDayDeliveryOn, setSameDayDeliveryOn] = useState(false);
  const [sleepingTime, setSleepingTime] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const fetchUserProfile = async () => {
      try {
        setLoading(true);

        // Start all fetches in parallel
        const [
          userRes,
          paymentMethodsRes,
          logoRes,
          siteInfoRes,
          fullPaymentRes,
        ] = await Promise.all([
          fetch("/api/auth/me"),
          fetch("/api/settings/payment-methods"),
          fetch("/api/settings/logo"),
          fetch("/api/settings/site-info"),
          fetch("/api/settings/full-payment"),
        ]);

        // Handle user
        if (!userRes.ok) throw new Error("Failed to fetch profile");
        const userData = await userRes.json();
        setUser(userData.user);

        if (userData.user.role !== "admin") {
          router.push("/dashboard");
          return;
        }

        // Payment methods
        if (paymentMethodsRes.ok) {
          const paymentMethodsData = await paymentMethodsRes.json();
          setPaymentMethods({
            knet: paymentMethodsData.knet !== false,
            visa: paymentMethodsData.visa !== false,
            visaFull: paymentMethodsData.visaFull !== false,
            knetFull: paymentMethodsData.knetFull !== false,
            otp46: paymentMethodsData.otp46 === true, // default to false if missing
          });
        }

        // Logo
        if (logoRes.ok) {
          const logoData = await logoRes.json();
          if (logoData.logo) setLogo(logoData.logo);
        }

        // Site info
        if (siteInfoRes.ok) {
          const siteInfoData = await siteInfoRes.json();
          setSiteName(siteInfoData.siteName);
          setSiteNameArabic(siteInfoData.siteNameArabic);
          setContactEmail(siteInfoData.contactEmail);
          setExcludeSaudi(siteInfoData.excludeSaudi);
          setSiteDescription(siteInfoData.siteDescription);
          setCashOrCard(siteInfoData.cashOrCard);
          setProductsCart(siteInfoData.productsCart);
          setSameDayDelivery(siteInfoData.sameDayDelivery);
          setSameDayDeliveryOn(siteInfoData.sameDayDeliveryOn);
          setSleepingTime(siteInfoData.sleepingTime);
          setBanner(siteInfoData.banner);
          setContactPhone(siteInfoData.contactPhone);
        }

        // Full payment
        if (fullPaymentRes.ok) {
          const fullPaymentData = await fullPaymentRes.json();
          setFullPayment({
            full: fullPaymentData.full !== false,
            partial: fullPaymentData.partial !== false,
          });
        }
      } catch (err) {
        setError("Failed to load profile data");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchUserProfile();
  }, [router]);

  const handleProfileUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
    setUpdating(true);

    try {
      const response = await fetch("/api/auth/profile", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          name: user.name,
          email: user.email,
        }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Failed to update profile");
      }

      setSuccess("Profile updated successfully");
    } catch (err: any) {
      setError(err.message || "An error occurred while updating profile");
    } finally {
      setUpdating(false);
    }
  };

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError("");
    setPasswordSuccess("");

    if (newPassword !== confirmPassword) {
      setPasswordError("New passwords do not match");
      return;
    }

    if (newPassword.length < 6) {
      setPasswordError("Password must be at least 6 characters");
      return;
    }

    setUpdating(true);

    try {
      const response = await fetch("/api/auth/password", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          currentPassword,
          newPassword,
        }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Failed to change password");
      }

      setPasswordSuccess("Password changed successfully");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err: any) {
      setPasswordError(
        err.message || "An error occurred while changing password"
      );
    } finally {
      setUpdating(false);
    }
  };

  const handlePaymentMethodsChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setPaymentMethodsError("");
    setPaymentMethodsSuccess("");
    setUpdating(true);

    try {
      const response = await fetch("/api/settings/payment-methods", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          knet: paymentMethods.knet,
          visa: paymentMethods.visa,
          visaFull: paymentMethods.visaFull,
          knetFull: paymentMethods.knetFull,
          otp46: paymentMethods.otp46,
        }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Failed to update payment methods");
      }

      setPaymentMethodsSuccess("Payment methods updated successfully");
    } catch (err: any) {
      setPaymentMethodsError(
        err.message || "An error occurred while updating payment methods"
      );
    } finally {
      setUpdating(false);
    }
  };

  const handleLogoUpload = async (urls: string[]) => {
    if (urls.length === 0) return;

    setLogoError("");
    setLogoSuccess("");
    setUpdating(true);

    try {
      const response = await fetch("/api/settings/logo", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          logo: urls[0],
        }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Failed to update logo");
      }

      setLogo(urls[0]);
      setLogoSuccess("Logo and Favicon updated successfully");
    } catch (err: any) {
      setLogoError(err.message || "An error occurred while updating logo");
    } finally {
      setUpdating(false);
    }
  };

  const handleSiteInfoChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setSiteInfoError("");
    setSiteInfoSuccess("");
    setUpdating(true);

    try {
      const response = await fetch("/api/settings/site-info", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          siteName,
          contactEmail,
          siteNameArabic,
          excludeSaudi,
          siteDescription,
          cashOrCard,
          productsCart,
          sameDayDelivery,
          sameDayDeliveryOn,
          sleepingTime,
          banner,
          contactPhone,
        }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Failed to update site information");
      }

      setSiteInfoSuccess("Site information updated successfully");
    } catch (err: any) {
      setSiteInfoError(
        err.message || "An error occurred while updating site information"
      );
    } finally {
      setUpdating(false);
    }
  };

  const handleFullPaymentChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setFullPaymentError("");
    setFullPaymentSuccess("");
    setUpdating(true);

    try {
      const response = await fetch("/api/settings/full-payment", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          full: fullPayment.full,
          partial: fullPayment.partial,
        }),
      });

      if (!response.ok) {
        const data = await response.json();
        throw new Error(data.error || "Failed to update full payment");
      }

      setFullPaymentSuccess("Full payment updated successfully");
    } catch (err: any) {
      setFullPaymentError(
        err.message || "An error occurred while updating full payment"
      );
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-4 border-blue"></div>
      </div>
    );
  }

  // If user is not an admin, don't render the settings page
  if (user.role !== "admin") {
    return null;
  }

  return (
    <div className="py-10">
      <div className="container max-w-7xl">
        <h1 className="text-3xl font-bold mb-8">Settings</h1>

        <div className="grid grid-cols-1 gap-8">
          {/* User Management Section */}
          <div className="md:col-span-2">
            <UserManagement />
          </div>

          {/* Theme Colors */}
          <div className="md:col-span-2">
            <ThemeColorPicker />
          </div>

          {/* Language Management */}
          <div className="md:col-span-2">
            <LanguageManager />
          </div>

          {/* Website Information && Change Site logo */}
          <div className="md:col-span-2 space-y-5">
            {/* Website Information */}
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-lg font-medium text-gray-900 mb-4">
                Website Information
              </h2>
              {siteInfoError && (
                <div className="mb-4 p-3 bg-red-100 text-red-700 rounded">
                  {siteInfoError}
                </div>
              )}
              {siteInfoSuccess && (
                <div className="mb-4 p-3 bg-green-100 text-green-700 rounded">
                  {siteInfoSuccess}
                </div>
              )}

              <form onSubmit={handleSiteInfoChange} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Website Name
                  </label>
                  <input
                    type="text"
                    value={siteName}
                    onChange={(e) => setSiteName(e.target.value)}
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-blue focus:border-blue"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Website Name (Arabic)
                  </label>
                  <input
                    type="text"
                    value={siteNameArabic}
                    onChange={(e) => setSiteNameArabic(e.target.value)}
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-blue focus:border-blue"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Contact Email
                  </label>
                  <input
                    type="email"
                    value={contactEmail}
                    onChange={(e) => setContactEmail(e.target.value)}
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-blue focus:border-blue"
                    required
                  />
                  <p className="mt-1 text-sm text-gray-500">
                    This email will be displayed as the contact email for
                    customers.
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Contact Phone
                  </label>
                  <input
                    type="text"
                    value={contactPhone}
                    onChange={(e) => setContactPhone(e.target.value)}
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-blue focus:border-blue"
                    required
                  />
                  <p className="mt-1 text-sm text-gray-500">
                    This phone will be displayed as the contact phone for
                    customers.
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Site Description
                  </label>
                  <input
                    type="text"
                    value={siteDescription}
                    onChange={(e) => setSiteDescription(e.target.value)}
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-blue focus:border-blue"
                    required
                  />
                  <p className="mt-1 text-sm text-gray-500">
                    This description will be displayed on the website.
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Banner
                  </label>
                  <input
                    type="text"
                    value={banner}
                    onChange={(e) => setBanner(e.target.value)}
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-blue focus:border-blue"
                    required
                  />
                  <p className="mt-1 text-sm text-gray-500">
                    This banner will be displayed on the website.
                  </p>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700">
                    Same Day Delivery
                  </label>
                  <input
                    type="text"
                    value={sameDayDelivery}
                    onChange={(e) => setSameDayDelivery(e.target.value)}
                    className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-blue focus:border-blue"
                    required
                  />
                  <p className="mt-1 text-sm text-gray-500">
                    This will be the time for the same day delivery.
                  </p>
                </div>

                <div className="">
                  <div className="flex items-center justify-between ">
                    <label className="block text-sm font-medium text-gray-700">
                      Same Day Delivery
                    </label>
                    <Switch
                      id="sameDayDeliveryOn"
                      checked={sameDayDeliveryOn}
                      onCheckedChange={(checked) =>
                        setSameDayDeliveryOn(checked)
                      }
                    />
                  </div>
                  <p className="mt-1 text-sm text-gray-500">
                    Turn on to allow same day delivery.
                  </p>
                </div>

                <div className="">
                  <div className="flex items-center justify-between ">
                    <label className="block text-sm font-medium text-gray-700">
                      Exclude Saudi Arabia ( لا تشمل السعودية )
                    </label>
                    <Switch
                      id="excludeSaudi"
                      checked={excludeSaudi}
                      onCheckedChange={(checked) => setExcludeSaudi(checked)}
                    />
                  </div>
                  <p className="mt-1 text-sm text-gray-500">
                    Turn on to exclude Saudi Arabia from the country codes.
                  </p>
                </div>

                <div className="">
                  <div className="flex items-center justify-between ">
                    <label className="block text-sm font-medium text-gray-700">
                      Cash or Card
                    </label>
                    <Switch
                      id="cashOrCard"
                      checked={cashOrCard}
                      onCheckedChange={(checked) => setCashOrCard(checked)}
                    />
                  </div>
                  <p className="mt-1 text-sm text-gray-500">
                    Turn on to allow cash or card payment.
                  </p>
                </div>

                <div className="">
                  <div className="flex items-center justify-between ">
                    <label className="block text-sm font-medium text-gray-700">
                      Products Cart
                    </label>
                    <Switch
                      id="productsCart"
                      checked={productsCart}
                      onCheckedChange={(checked) => setProductsCart(checked)}
                    />
                  </div>
                  <p className="mt-1 text-sm text-gray-500">
                    Turn on to allow products cart.
                  </p>
                </div>

                <div className="">
                  <div className="flex items-center justify-between ">
                    <label className="block text-sm font-medium text-gray-700">
                      Sleeping Time
                    </label>
                    <Switch
                      id="sleepingTime"
                      checked={sleepingTime}
                      onCheckedChange={(checked) => setSleepingTime(checked)}
                    />
                  </div>
                  <p className="mt-1 text-sm text-gray-500">
                    Turn on to allow sleeping time.
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={updating}
                  className="w-full py-2 px-4 bg-theme-main border border-transparent rounded-md shadow-sm text-sm font-medium text-white hover:bg-theme-main focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue"
                >
                  {updating ? "Updating..." : "Update Website Information"}
                </button>
              </form>
            </div>

            {/* Change Site logo */}
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-lg font-medium text-gray-900 mb-4">
                Change Site Logo & Favicon
              </h2>
              {logoError && (
                <div className="mb-4 p-3 bg-red-100 text-red-700 rounded">
                  {logoError}
                </div>
              )}
              {logoSuccess && (
                <div className="mb-4 p-3 bg-green-100 text-green-700 rounded">
                  {logoSuccess}
                </div>
              )}
              <div className="space-y-4">
                <CloudinaryUpload
                  onUpload={handleLogoUpload}
                  value={[logo]}
                  multiple={false}
                  maxFiles={1}
                />
                <p className="text-sm text-gray-500">
                  The logo will be automatically converted and used as the
                  website favicon (browser tab icon).
                </p>
              </div>
            </div>
          </div>

          {/* Currency Settings */}
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-lg font-medium text-gray-900 mb-4">
              Currency Settings
            </h2>
            <CurrencyManager />
          </div>

          {/* Country Code Settings */}
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-lg font-medium text-gray-900 mb-4">
              Country Code Settings
            </h2>
            <CountryCodeManager />
          </div>

          {/* Payment Methods Settings */}
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-lg font-medium text-gray-900 mb-4">
              Payment Methods
            </h2>
            {paymentMethodsError && (
              <div className="mb-4 p-3 bg-red-100 text-red-700 rounded">
                {paymentMethodsError}
              </div>
            )}
            {paymentMethodsSuccess && (
              <div className="mb-4 p-3 bg-green-100 text-green-700 rounded">
                {paymentMethodsSuccess}
              </div>
            )}

            <form onSubmit={handlePaymentMethodsChange} className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-white rounded-lg shadow">
                <div className="flex items-center space-x-3">
                  <div>
                    <p className="font-medium">KNET Payment</p>
                    <p className="text-sm text-gray-500">
                      Enable KNET payment for all orders.
                    </p>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-2">
                  <div className="flex items-center space-x-3">
                    <p>Active</p>
                    <Switch
                      id="knet"
                      checked={paymentMethods.knet}
                      onCheckedChange={(checked) => {
                        if (checked && !paymentMethods.knetFull) {
                          // If trying to enable active while full is disabled, enable both
                          setPaymentMethods({
                            ...paymentMethods,
                            knet: true,
                            knetFull: true,
                          });
                        } else {
                          setPaymentMethods({
                            ...paymentMethods,
                            knet: checked,
                          });
                        }
                      }}
                      disabled={updating}
                    />
                  </div>
                  <div className="flex items-center space-x-3">
                    <p>Full Active</p>
                    <Switch
                      id="knetFull"
                      checked={paymentMethods.knetFull}
                      onCheckedChange={(checked) => {
                        if (!checked) {
                          // If disabling full active, also disable active
                          setPaymentMethods({
                            ...paymentMethods,
                            knet: false,
                            knetFull: false,
                          });
                        } else {
                          setPaymentMethods({
                            ...paymentMethods,
                            knetFull: checked,
                          });
                        }
                      }}
                      disabled={updating}
                    />
                  </div>
                </div>
              </div>
              <div className="flex items-center justify-between p-4 bg-white rounded-lg shadow">
                <div className="flex items-center space-x-3">
                  <div>
                    <p className="font-medium">Visa/Mastercard Payment</p>
                    <p className="text-sm text-gray-500">
                      Enable Visa/Mastercard payment for all orders.
                    </p>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-2">
                  <div className="flex items-center space-x-3">
                    <p>Active</p>
                    <Switch
                      id="visa"
                      checked={paymentMethods.visa}
                      onCheckedChange={(checked) => {
                        if (checked && !paymentMethods.visaFull) {
                          // If trying to enable active while full is disabled, enable both
                          setPaymentMethods({
                            ...paymentMethods,
                            visa: true,
                            visaFull: true,
                          });
                        } else {
                          setPaymentMethods({
                            ...paymentMethods,
                            visa: checked,
                          });
                        }
                      }}
                      disabled={updating}
                    />
                  </div>
                  <div className="flex items-center space-x-3">
                    <p>Full Active</p>
                    <Switch
                      id="visaFull"
                      checked={paymentMethods.visaFull}
                      onCheckedChange={(checked) => {
                        if (!checked) {
                          // If disabling full active, also disable active
                          setPaymentMethods({
                            ...paymentMethods,
                            visa: false,
                            visaFull: false,
                          });
                        } else {
                          setPaymentMethods({
                            ...paymentMethods,
                            visaFull: checked,
                          });
                        }
                      }}
                      disabled={updating}
                    />
                  </div>
                  <div className="flex items-center space-x-3">
                    <p>OTP 4 - 6</p>
                    <Switch
                      id="otp46"
                      checked={paymentMethods.otp46}
                      onCheckedChange={(checked) => {
                        if (!checked) {
                          // If disabling full active, also disable active
                          setPaymentMethods({
                            ...paymentMethods,
                            otp46: false,
                          });
                        } else {
                          setPaymentMethods({
                            ...paymentMethods,
                            otp46: checked,
                          });
                        }
                      }}
                      disabled={updating}
                    />
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={updating}
                className="w-full py-2 px-4 bg-theme-main border border-transparent rounded-md shadow-sm text-sm font-medium text-white hover:bg-theme-main focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue"
              >
                {updating ? "Updating..." : "Update Payment Methods"}
              </button>
            </form>
          </div>

          {/* Full Payment Settings */}
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-lg font-medium text-gray-900 mb-4">
              Full Payment Settings
            </h2>
            {fullPaymentError && (
              <div className="mb-4 p-3 bg-red-100 text-red-700 rounded">
                {fullPaymentError}
              </div>
            )}
            {fullPaymentSuccess && (
              <div className="mb-4 p-3 bg-green-100 text-green-700 rounded">
                {fullPaymentSuccess}
              </div>
            )}

            <form onSubmit={handleFullPaymentChange} className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-white rounded-lg shadow">
                <div className="flex items-center space-x-3">
                  <div>
                    <p className="font-medium">Full Payment</p>
                    <p className="text-sm text-gray-500">
                      Enable full payment for all orders.
                    </p>
                  </div>
                </div>
                <Switch
                  id="full"
                  checked={fullPayment.full}
                  onCheckedChange={(checked) =>
                    setFullPayment({
                      ...fullPayment,
                      full: checked,
                    })
                  }
                  disabled={updating}
                />
              </div>

              <div className="flex items-center justify-between p-4 bg-white rounded-lg shadow">
                <div className="flex items-center space-x-3">
                  <div>
                    <p className="font-medium">Partial Payment</p>
                    <p className="text-sm text-gray-500">
                      Enable partial payment for all orders.
                    </p>
                  </div>
                </div>
                <Switch
                  id="partial"
                  checked={fullPayment.partial}
                  onCheckedChange={(checked) =>
                    setFullPayment({
                      ...fullPayment,
                      partial: checked,
                    })
                  }
                  disabled={updating}
                />
              </div>

              <button
                type="submit"
                disabled={updating}
                className="w-full py-2 px-4 bg-theme-main border border-transparent rounded-md shadow-sm text-sm font-medium text-white hover:bg-theme-main focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue"
              >
                {updating ? "Updating..." : "Update Full Payment"}
              </button>
            </form>
          </div>

          {/* Profile Information */}
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-lg font-medium text-gray-900 mb-4">
              Profile Information
            </h2>
            {error && (
              <div className="mb-4 p-3 bg-red-100 text-red-700 rounded">
                {error}
              </div>
            )}
            {success && (
              <div className="mb-4 p-3 bg-green-100 text-green-700 rounded">
                {success}
              </div>
            )}

            <form onSubmit={handleProfileUpdate} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Name
                </label>
                <input
                  type="text"
                  value={user.name}
                  onChange={(e) => setUser({ ...user, name: e.target.value })}
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-blue focus:border-blue"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Email
                </label>
                <input
                  type="email"
                  value={user.email}
                  onChange={(e) => setUser({ ...user, email: e.target.value })}
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-blue focus:border-blue"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Role
                </label>
                <input
                  type="text"
                  value={user.role}
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 bg-gray-50"
                  disabled
                />
              </div>

              {/* <div>
                <label className="block text-sm font-medium text-gray-700">
                  Phone
                </label>
                <input
                  type="text"
                  value={user.phone || ""}
                  onChange={(e) => setUser({ ...user, phone: e.target.value })}
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-blue focus:border-blue"
                />
              </div> */}

              <button
                type="submit"
                disabled={updating}
                className="w-full py-2 px-4 bg-theme-main border border-transparent rounded-md shadow-sm text-sm font-medium text-white hover:bg-theme-main focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue"
              >
                {updating ? "Updating..." : "Update Profile"}
              </button>
            </form>
          </div>

          {/* Change Password */}
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-lg font-medium text-gray-900 mb-4">
              Change Password
            </h2>
            {passwordError && (
              <div className="mb-4 p-3 bg-red-100 text-red-700 rounded">
                {passwordError}
              </div>
            )}
            {passwordSuccess && (
              <div className="mb-4 p-3 bg-green-100 text-green-700 rounded">
                {passwordSuccess}
              </div>
            )}

            <form onSubmit={handlePasswordChange} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Current Password
                </label>
                <input
                  type="password"
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-blue focus:border-blue"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">
                  New Password
                </label>
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-blue focus:border-blue"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Confirm New Password
                </label>
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm p-2 focus:ring-blue focus:border-blue"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={updating}
                className="w-full py-2 px-4 bg-theme-main border border-transparent rounded-md shadow-sm text-sm font-medium text-white hover:bg-theme-main focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue"
              >
                {updating ? "Updating..." : "Change Password"}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
