// src/page/license-key/ActivateLicense.jsx
import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import SwalToast from "../../../component/SwalToast/SwalToast.js";
import Loading from "../../../component/Loading/Loading.component";
import { getByIdRequest, updateRequest } from "../../../util/request_api";
import {
  FaKey,
  FaCheck,
  FaTimes,
  FaClock,
  FaCalendarAlt,
  FaBuilding,
} from "react-icons/fa";

// Logo
import logo from "../../../asset/gif/logo.svg";

function ActivateLicense({ auth }) {
  const navigate = useNavigate();
  const swalToast = new SwalToast();
  const [isLoading, setIsLoading] = useState(false);
  const [licenseKey, setLicenseKey] = useState("");
  const [licenseData, setLicenseData] = useState(null);
  const [isValidating, setIsValidating] = useState(false);
  const [error, setError] = useState(null);
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  
  // ✅ Business data from API (not from cookie)
  const [business, setBusiness] = useState(null);
  const [isLoadingBusiness, setIsLoadingBusiness] = useState(true);

  const access_token = auth?.getClientLogin()?.data?.access_token;
  const userId = auth?.getClientLogin()?.data?._id;
  const businessId = auth?.getClientLogin()?.data.biz?._id

  // ✅ Fetch business data on mount
  useEffect(() => {
    if (userId && access_token) {
      fetchBusinessData();
    }
  }, [userId, access_token]);

  const fetchBusinessData = async () => {

   
    try {
      setIsLoadingBusiness(true);
      const result = await getByIdRequest(
        `${process.env.REACT_APP_API_HOST}/api/admin/business/${businessId}`,
        access_token
      );
      
      if (result?.success) {
        // If user has multiple businesses, get the first one or the one with license
        const businessData = result?.data || null;

        console.log(businessData)
        setBusiness(businessData);
      }
    } catch (error) {
      console.error("❌ Error fetching business:", error);
    } finally {
      setIsLoadingBusiness(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!licenseKey.trim()) {
      swalToast.toastError("Please enter a license key!", 3000);
      return;
    }

    setError(null);
    setIsValidating(true);

    try {
      // Use getByIdRequest to fetch license by key
      const result = await getByIdRequest(
        `${process.env.REACT_APP_API_HOST}/api/admin/license-key-find-by-license-key/${licenseKey.trim()}`,
        access_token
      );

      if (result?.success) {
        setLicenseData(result.data);
        // Show the confirm dialog
        setShowConfirmDialog(true);
        swalToast.toastSuccess("License key found!", 3000);
      } else {
        setError(result?.message || "Invalid license key!");
        swalToast.toastError(result?.message || "Invalid license key!", 3000);
        setLicenseData(null);
      }
    } catch (error) {
      console.error("❌ Error finding license:", error);
      setError("Failed to find license key. Please try again.");
      swalToast.toastError("Failed to find license key!", 3000);
      setLicenseData(null);
    } finally {
      setIsValidating(false);
    }
  };

  // START COUNT expire from now
  const calculateExpireDate = (canUseMonth) => {
    const now = new Date();
    now.setMonth(now.getMonth() + canUseMonth);
    return now;
  };

  const handleConfirmActivation = async () => {
    if (!licenseData) return;

    setIsLoading(true);
    setShowConfirmDialog(false);

    try {
      const businessId = business?._id;
      if (!businessId) {
        swalToast.toastError("Business not found! Please create a business first.", 3000);
        setIsLoading(false);
        return;
      }

      // Check if license is already assigned
      if (licenseData.business_id) {
        swalToast.toastError(
          `This license is already assigned to ${licenseData.business_id.name}!`,
          3000
        );
        setIsLoading(false);
        return;
      }

      // ✅ Calculate expire date from can_use_month starting from NOW
      const newExpireDate = calculateExpireDate(licenseData.can_use_month);

      // ✅ 1. Update Business with license info
      const updateData = {
        license_key_latest: licenseData.license_key,
        license_key_expired_date: newExpireDate,
      };

      const result = await updateRequest(
        `${process.env.REACT_APP_API_HOST}/api/admin/business/${businessId}`,
        updateData,
        access_token
      );

      if (!result?.success) {
        swalToast.toastError(
          result?.message || "Failed to update business!",
          3000
        );
        setIsLoading(false);
        return;
      }

      // ✅ 2. Update License with business_id and new expire_date
      const updateDataLicense = {
        business_id: businessId,
        expire_date: newExpireDate,
      };

      const resultLicense = await updateRequest(
        `${process.env.REACT_APP_API_HOST}/api/admin/license-key/${licenseData._id}`,
        updateDataLicense,
        access_token
      );

      if (!resultLicense?.success) {
        swalToast.toastError(
          resultLicense?.message || "Failed to update license!",
          3000
        );
        setIsLoading(false);
        return;
      }

      // ✅ 3. Success - both updates completed
      swalToast.toastSuccess("License activated successfully!", 3000);

      // ✅ 4. Refresh business data
      await fetchBusinessData();

      // Update auth data
      const currentAuth = auth.getClientLogin();
      if (currentAuth) {
        auth.setClientLogin({
          ...currentAuth,
          data: {
            ...currentAuth?.data,
            biz: {
              ...currentAuth?.data?.biz,
              license_key_latest: licenseData.license_key,
              license_key_expired_date: newExpireDate,
            },
          },
        });
      }

      setTimeout(() => {
        navigate("/admin/summary");
      }, 2000);

    } catch (error) {
      console.error("❌ Error activating license:", error);
      swalToast.toastError(
        error?.response?.data?.message || "Failed to activate license!",
        3000
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleCancel = () => {
    setShowConfirmDialog(false);
    setLicenseData(null);
    setLicenseKey("");
  };

  // Check if license is expired
  const isExpired = (expireDate) => {
    if (!expireDate) return false;
    return new Date(expireDate) <= new Date();
  };

  // Get days remaining
  const getDaysRemaining = (expireDate) => {
    if (!expireDate) return null;
    const now = new Date();
    const target = new Date(expireDate);
    const diff = target - now;
    if (diff <= 0) return 0;
    return Math.ceil(diff / (1000 * 60 * 60 * 24));
  };

  // Format date
  const formatDate = (date) => {
    if (!date) return "N/A";
    return new Date(date).toLocaleDateString("en-US", {
      year: "numeric",
      month: "long",
      day: "numeric",
    });
  };

  // Check if current business has an active license
  const hasActiveLicense =
    business?.license_key_latest &&
    !isExpired(business?.license_key_expired_date);

  if (isLoadingBusiness) {
    return (
      <div className="container">
        <div className="row justify-content-center">
          <div className="col-md-8 col-lg-6">
            <div className="text-center py-5">
              <Loading is_loading={true} />
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="row justify-content-center">
        <div className="col-md-8 col-lg-6">
          <div
            className="card shadow-sm"
            style={{ borderRadius: "12px", border: "none" }}
          >
            <div className="card-body p-4">
              {/* Header */}
              <div className="text-center mb-4">
                <img
                  src={logo}
                  alt="Live Board KH"
                  style={{ height: "60px", objectFit: "contain" }}
                />
                <h4
                  className="mt-3"
                  style={{ color: "#5D4037", fontWeight: "700" }}
                >
                  Activate License
                </h4>
                <p className="text-muted" style={{ fontSize: "14px" }}>
                  Enter your license key to activate your account
                </p>
              </div>

              {/* Current License Status */}
              {business && (
                <div
                  className="mb-4 p-3"
                  style={{
                    background: hasActiveLicense ? "#e8f5e9" : "#fff3e0",
                    borderRadius: "8px",
                    border: `1px solid ${hasActiveLicense ? "#4CAF50" : "#FF9800"}`,
                  }}
                >
                  <div
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: "10px",
                    }}
                  >
                    {hasActiveLicense ? (
                      <FaCheck style={{ color: "#4CAF50", fontSize: "20px" }} />
                    ) : (
                      <FaTimes style={{ color: "#FF9800", fontSize: "20px" }} />
                    )}
                    <div>
                      <div style={{ fontWeight: "600", color: "#5D4037" }}>
                        {hasActiveLicense
                          ? "License Active"
                          : "No Active License"}
                      </div>
                      {hasActiveLicense && (
                        <div style={{ fontSize: "13px", color: "#4CAF50" }}>
                          <FaClock style={{ marginRight: "5px" }} />
                          Expires in{" "}
                          {getDaysRemaining(
                            business.license_key_expired_date,
                          )}{" "}
                          days
                          <br />
                          <small>Key: {business.license_key_latest}</small>
                        </div>
                      )}
                      {!hasActiveLicense && business.license_key_latest && (
                        <div style={{ fontSize: "13px", color: "#FF9800" }}>
                          <FaClock style={{ marginRight: "5px" }} />
                          License expired on{" "}
                          {formatDate(business.license_key_expired_date)}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {!business && (
                <div
                  className="mb-4 p-3"
                  style={{
                    background: "#fff3e0",
                    borderRadius: "8px",
                    border: "1px solid #FF9800",
                  }}
                >
                  <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                    <FaBuilding style={{ color: "#FF9800", fontSize: "20px" }} />
                    <div>
                      <div style={{ fontWeight: "600", color: "#5D4037" }}>
                        No Business Found
                      </div>
                      <div style={{ fontSize: "13px", color: "#8D7A6B" }}>
                        Please create a business first before activating a license.
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* License Key Input */}
              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label
                    style={{
                      fontWeight: "600",
                      color: "#5D4037",
                      fontSize: "14px",
                    }}
                  >
                    <FaKey style={{ marginRight: "8px" }} />
                    License Key
                  </label>
                  <div className="d-flex gap-2">
                    <input
                      type="text"
                      className="form-control"
                      placeholder="Enter your license key (e.g. A1B2C-D3E4F-G5H6I-J7K8L-M9N0P)"
                      value={licenseKey}
                      onChange={(e) => {
                        setLicenseKey(e.target.value.toUpperCase());
                        setError(null);
                        setLicenseData(null);
                        setShowConfirmDialog(false);
                      }}
                      style={{
                        borderRadius: "8px",
                        padding: "10px 14px",
                        fontSize: "14px",
                        fontFamily: "'Inter', sans-serif",
                        textTransform: "uppercase",
                        borderColor: error ? "#dc3545" : "#ddd",
                      }}
                    />
                    <button
                      type="submit"
                      className="btn"
                      disabled={isValidating || !licenseKey.trim()}
                      style={{
                        background: "linear-gradient(135deg, #E85D04, #CC4400)",
                        color: "#fff",
                        borderRadius: "8px",
                        padding: "10px 20px",
                        whiteSpace: "nowrap",
                        border: "none",
                        opacity: isValidating || !licenseKey.trim() ? 0.7 : 1,
                        cursor:
                          isValidating || !licenseKey.trim()
                            ? "not-allowed"
                            : "pointer",
                      }}
                    >
                      {isValidating ? "Checking..." : "Validate"}
                    </button>
                  </div>
                  {error && (
                    <div
                      style={{
                        color: "#dc3545",
                        fontSize: "13px",
                        marginTop: "5px",
                      }}
                    >
                      {error}
                    </div>
                  )}
                </div>
              </form>

              {/* Info Box */}
              <div
                className="mt-4 p-3"
                style={{
                  background: "#e3f2fd",
                  borderRadius: "8px",
                  fontSize: "13px",
                  color: "#1565C0",
                }}
              >
                <strong>💡 How to get a license key?</strong>
                <p className="mt-1" style={{ marginBottom: 0 }}>
                  Contact your system administrator to obtain a valid license
                  key for your business. Each license key is unique and can only
                  be used once.
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Confirm Dialog Modal */}
      {showConfirmDialog && licenseData && (
        <div
          className="modal-overlay"
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: "rgba(0, 0, 0, 0.5)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 9999,
            padding: "20px",
          }}
        >
          <div
            className="modal-content"
            style={{
              backgroundColor: "#fff",
              borderRadius: "12px",
              maxWidth: "550px",
              width: "100%",
              maxHeight: "90vh",
              overflow: "auto",
              boxShadow: "0 10px 40px rgba(0,0,0,0.2)",
              position: "relative",
              padding: "30px",
            }}
          >
            {/* Header */}
            <div style={{ textAlign: "center", marginBottom: "20px" }}>
              <div
                style={{
                  width: "60px",
                  height: "60px",
                  borderRadius: "50%",
                  background: "linear-gradient(135deg, #4CAF50, #388E3C)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  margin: "0 auto 12px",
                  color: "#fff",
                  fontSize: "28px",
                }}
              >
                <FaCheck />
              </div>
              <h4 style={{ color: "#5D4037", fontWeight: "700", margin: 0 }}>
                Confirm Activation
              </h4>
              <p style={{ color: "#8D7A6B", fontSize: "14px", marginTop: "4px" }}>
                Please review the license details before activating
              </p>
            </div>

            {/* License Details */}
            <div
              style={{
                background: "#f5f5f5",
                borderRadius: "8px",
                padding: "16px",
                marginBottom: "20px",
                border: "1px solid #e0e0e0",
              }}
            >
              <div style={{ fontSize: "14px" }}>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    padding: "6px 0",
                  }}
                >
                  <span style={{ color: "#8D7A6B" }}>License Key</span>
                  <span style={{ fontWeight: "600", color: "#E85D04" }}>
                    <FaKey style={{ marginRight: "5px" }} />
                    {licenseData.license_key}
                  </span>
                </div>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    padding: "6px 0",
                    borderTop: "1px solid #e0e0e0",
                  }}
                >
                  <span style={{ color: "#8D7A6B" }}>Business</span>
                  <span style={{ fontWeight: "500", color: "#5D4037" }}>
                    <FaBuilding style={{ marginRight: "5px", color: "#2196F3" }} />
                    {licenseData.business_id?.name || "Unassigned"}
                    {!licenseData.business_id && (
                      <span style={{ color: "#4CAF50", marginLeft: "5px" }}>
                        (Available)
                      </span>
                    )}
                  </span>
                </div>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    padding: "6px 0",
                    borderTop: "1px solid #e0e0e0",
                  }}
                >
                  <span style={{ color: "#8D7A6B" }}>Duration</span>
                  <span style={{ fontWeight: "500", color: "#5D4037" }}>
                    {licenseData.can_use_month || "N/A"} month(s)
                  </span>
                </div>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    padding: "6px 0",
                    borderTop: "1px solid #e0e0e0",
                  }}
                >
                  <span style={{ color: "#8D7A6B" }}>Expires</span>
                  <span
                    style={{
                      fontWeight: "600",
                      color: isExpired(licenseData.expire_date)
                        ? "#dc3545"
                        : "#4CAF50",
                    }}
                  >
                    <FaCalendarAlt style={{ marginRight: "5px" }} />
                    {formatDate(licenseData.expire_date)}
                    {!isExpired(licenseData.expire_date) && (
                      <span style={{ marginLeft: "5px", fontSize: "12px" }}>
                        ({getDaysRemaining(licenseData.expire_date)} days left)
                      </span>
                    )}
                  </span>
                </div>
                <div
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    padding: "6px 0",
                    borderTop: "1px solid #e0e0e0",
                  }}
                >
                  <span style={{ color: "#8D7A6B" }}>Status</span>
                  <span
                    style={{
                      fontWeight: "600",
                      color: licenseData.is_valid ? "#4CAF50" : "#dc3545",
                    }}
                  >
                    {licenseData.is_valid ? (
                      <span>
                        <FaCheck style={{ marginRight: "5px" }} /> Valid
                      </span>
                    ) : (
                      <span>
                        <FaTimes style={{ marginRight: "5px" }} /> Invalid
                      </span>
                    )}
                  </span>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div style={{ display: "flex", gap: "12px" }}>
              <button
                onClick={handleCancel}
                style={{
                  flex: 1,
                  padding: "10px",
                  background: "transparent",
                  color: "#8D7A6B",
                  border: "2px solid #ddd",
                  borderRadius: "8px",
                  cursor: "pointer",
                  fontSize: "15px",
                  fontWeight: "600",
                  fontFamily: "'Inter', sans-serif",
                  transition: "all 0.3s",
                }}
                onMouseEnter={(e) => {
                  e.target.style.borderColor = "#5D4037";
                  e.target.style.color = "#5D4037";
                }}
                onMouseLeave={(e) => {
                  e.target.style.borderColor = "#ddd";
                  e.target.style.color = "#8D7A6B";
                }}
              >
                Cancel
              </button>
              <button
                onClick={handleConfirmActivation}
                disabled={
                  isLoading ||
                  licenseData.business_id ||
                  !licenseData.is_valid ||
                  !business
                }
                style={{
                  flex: 2,
                  padding: "10px",
                  background:
                    licenseData.business_id || !licenseData.is_valid || !business
                      ? "#ccc"
                      : "linear-gradient(135deg, #4CAF50, #388E3C)",
                  color: "#fff",
                  border: "none",
                  borderRadius: "8px",
                  cursor:
                    licenseData.business_id || !licenseData.is_valid || !business
                      ? "not-allowed"
                      : "pointer",
                  fontSize: "15px",
                  fontWeight: "600",
                  fontFamily: "'Inter', sans-serif",
                  opacity:
                    licenseData.business_id || !licenseData.is_valid || !business ? 0.6 : 1,
                }}
              >
                {isLoading
                  ? "Activating..."
                  : !business
                  ? "No Business Found"
                  : licenseData.business_id
                  ? "Already Assigned"
                  : !licenseData.is_valid
                  ? "Invalid License"
                  : "Activate License"}
              </button>
            </div>

            {licenseData.business_id && (
              <p
                style={{
                  textAlign: "center",
                  marginTop: "12px",
                  fontSize: "13px",
                  color: "#e67e22",
                }}
              >
                <FaTimes style={{ marginRight: "5px" }} />
                This license is already assigned to{" "}
                <strong>{licenseData.business_id.name}</strong>
              </p>
            )}
          </div>
        </div>
      )}

      <Loading is_loading={isLoading || isValidating} />
    </div>
  );
}

export default ActivateLicense;