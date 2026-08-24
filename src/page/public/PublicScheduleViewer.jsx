import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import Loading from "../../component/Loading/Loading.component";
import logo from "../../asset/gif/logo.svg";
import SwalToast from "../../component/SwalToast/SwalToast";
import BoardSchedule from "../public/Segment/BoardSchedule";
import MutilBoard from "../public/Segment/MutilBoard";
import SingleSchedule from "../public/Segment/SingleSchedule";

function PublicScheduleViewer() {
  const location = useLocation();
  const navigate = useNavigate();
  const swalToast = new SwalToast();

  // ✅ Get everything after /public/ - this will be the full public URL
  const fullPublicUrl = location.pathname.replace("/public/", "");
  const [isLoading, setIsLoading] = useState(true);
  const [pageWillShow, setPageWillShow] = useState(<Loading is_loading={true}/>);

  useEffect(() => {
    if (fullPublicUrl) {
      getURLPublic();
    } else {
      // If no URL provided, redirect to home
      navigate("/");
    }
  }, [location.pathname]);

  // ✅ Check if business has valid license
  const hasValidLicense = (bizData) => {
    if (!bizData) return false;
    
    const hasLicenseKey = bizData.license_key_latest && bizData.license_key_expired_date;
    if (!hasLicenseKey) return false;
    
    const now = new Date();
    const expireDate = new Date(bizData.license_key_expired_date);
    return expireDate > now;
  };

  // ✅ Trial Mode Locked View
  const TrialLockedView = ({ businessName }) => {
    return (
      <div style={{
        minHeight: '100vh',
        background: '#f5f0eb',
        padding: '20px',
        fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
      }}>
        <div style={{
          maxWidth: '600px',
          width: '100%',
          background: '#ffffff',
          border: '2px solid #FF9800',
          borderRadius: '16px',
          boxShadow: '0 10px 40px rgba(0,0,0,0.1)',
          overflow: 'hidden',
          textAlign: 'center',
          padding: '50px 40px',
          position: 'relative',
        }}>
          {/* Lock Icon */}
          <div style={{
            width: '80px',
            height: '80px',
            borderRadius: '50%',
            background: 'linear-gradient(135deg, #fff3e0, #ffe0b2)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            margin: '0 auto 20px',
          }}>
            <span style={{ fontSize: '40px' }}>🔒</span>
          </div>

          {/* Title */}
          <h2 style={{
            color: '#E85D04',
            fontSize: '28px',
            fontWeight: '700',
            marginBottom: '8px',
            fontFamily: "'Inter', sans-serif",
          }}>
            Trial Mode
          </h2>
          
          <div style={{
            display: 'inline-block',
            background: '#fff3e0',
            padding: '4px 16px',
            borderRadius: '20px',
            marginBottom: '16px',
          }}>
            <span style={{
              color: '#FF9800',
              fontSize: '13px',
              fontWeight: '600',
              fontFamily: "'Inter', sans-serif",
            }}>
              ⚠️ License Required
            </span>
          </div>

          {/* Business Info */}
          <div style={{
            background: '#faf7f5',
            borderRadius: '8px',
            padding: '16px',
            marginBottom: '20px',
          }}>
            <p style={{
              color: '#8D7A6B',
              fontSize: '14px',
              fontFamily: "'Inter', sans-serif",
              margin: 0,
            }}>
              <strong style={{ color: '#5D4037' }}>{businessName || 'Business'}</strong>
              {' '}is currently in trial mode.
            </p>
          </div>

          {/* Message */}
          <p style={{
            color: '#8D7A6B',
            fontSize: '15px',
            fontFamily: "'Inter', sans-serif",
            lineHeight: '1.6',
            marginBottom: '24px',
          }}>
            This content is locked. Please contact the business owner to activate 
            a valid license to view this schedule.
          </p>

          {/* Status Info */}
          <div style={{
            display: 'flex',
            justifyContent: 'center',
            gap: '12px',
            flexWrap: 'wrap',
            marginBottom: '24px',
          }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              color: '#8D7A6B',
              fontSize: '13px',
              fontFamily: "'Inter', sans-serif",
            }}>
              <span style={{ 
                display: 'inline-block', 
                width: '8px', 
                height: '8px', 
                borderRadius: '50%', 
                background: '#FF9800',
                animation: 'pulse 1.5s ease-in-out infinite',
              }} />
              Trial Mode
            </div>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              color: '#8D7A6B',
              fontSize: '13px',
              fontFamily: "'Inter', sans-serif",
            }}>
              <span style={{ 
                display: 'inline-block', 
                width: '8px', 
                height: '8px', 
                borderRadius: '50%', 
                background: '#e74c3c',
              }} />
              Locked
            </div>
          </div>

          {/* Footer */}
          <div style={{
            borderTop: '1px solid #f0ece8',
            paddingTop: '16px',
            marginTop: '8px',
          }}>
            <p style={{
              color: '#B8A89A',
              fontSize: '12px',
              fontFamily: "'Inter', sans-serif",
              margin: 0,
            }}>
              Live Board KH • Secure Content
            </p>
          </div>
        </div>
      </div>
    );
  };

  const getURLPublic = async () => {
    setIsLoading(true);
    setPageWillShow(<Loading />);
    
    try {
      var checkBizSlug = fullPublicUrl;
      // Get only the first part (slug)
      const slugBiz = checkBizSlug.split("/")[0];

      // Find Only slug
      var apiBizFindSlug = `${process.env.REACT_APP_API_HOST}/api/admin/business-find-slug/${slugBiz}`;

      const response = await fetch(apiBizFindSlug, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
        },
      });

      const data = await response.json();

      if (data?.success) {
        const bizData = data?.data;

        // ✅ Check if business has valid license
        const isValidLicense = hasValidLicense(bizData);

        // ✅ If no valid license, show locked view
        if (!isValidLicense) {
          setPageWillShow(<TrialLockedView businessName={bizData?.name} />);
          setIsLoading(false);
          return;
        }

        // find type of public behind
        const type = checkBizSlug.split("/")[1];
        // [single-schedule, board-schedule, multi-board]

        // Prepare slug
        const bizSlug = slugBiz;
        const urlType = type;
        const checkURL = checkBizSlug.split("/")[2];
        const fullURl = fullPublicUrl;

        if (type === "single-schedule") {
          setPageWillShow(<SingleSchedule 
            biz_slug={bizSlug}
            url_type={urlType}
            base_url={checkURL}
            full_url={fullURl}
          />);
        } else if (type === "board-schedule") {
          setPageWillShow(<BoardSchedule
            biz_slug={bizSlug}
            url_type={urlType}
            base_url={checkURL}
            full_url={fullURl}
          />);
        } else if (type === "multiboard-board") {
          setPageWillShow(<MutilBoard
            biz_slug={bizSlug}
            url_type={urlType}
            base_url={checkURL}
            full_url={fullURl}
          />);
        } else {
          // Invalid type - show error and redirect
          swalToast.toastError("Invalid schedule type!", 3000);
          setTimeout(() => {
            navigate("/");
          }, 2000);
        }
      } else {
        // Business not found - show error and redirect
        swalToast.toastError(data?.message || "Business not found!", 3000);
        setTimeout(() => {
          navigate("/");
        }, 2000);
      }
    } catch (error) {
      console.error("❌ Error fetching business:", error);
      swalToast.toastError("Failed to load schedule!", 3000);
      setTimeout(() => {
        navigate("/");
      }, 2000);
    } finally {
      setIsLoading(false);
    }
  };

  return pageWillShow;
}

export default PublicScheduleViewer;