// src/page/business/index.jsx
import React, { useState, useRef, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";

// Component
import CustomInput from "../../../component/Input/CustomInput.component";
import CustomSelect from "../../../component/Select/CustomSelect.component.jsx";
import RowBreaker from "../../../component/Boostramp/RowBreaker.component";
import ButtonClearAndSave from "../../../component/Button/ButtonClearAndSave.component";
import Title from "../../../component/Title/Title.component";
import Loading from "../../../component/Loading/LoadingFit.component.jsx";

// Script
import SwalToast from "../../../component/SwalToast/SwalToast.js";
import CustomInputHelper from "../../../component/Input/CustomInputHelper.script";
import { getByIdRequest, updateRequest, getAllRequest } from "../../../util/request_api.js";
import RouteScript from "../../../route/route.script";

// Icon
import { FaBuilding, FaImage } from "react-icons/fa";
import { MdBusiness } from "react-icons/md";

function Index({ mode, auth }) {
  //==================================
  // Declaration
  const { id } = useParams();
  const navigate = useNavigate();
  const swalToast = new SwalToast();
  const customInputHelper = new CustomInputHelper();
  const routeScript = new RouteScript();
  const formRef = useRef();
  
  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isEditMode, setIsEditMode] = useState(mode === "edit" || false);
  const [allBusinesses, setAllBusinesses] = useState([]);

  // Get business ID from auth or params
  const businessId = id || auth?.getClientLogin()?.data?.biz?._id || null;
  const access_token = auth?.getClientLogin()?.data?.access_token;

  // API Endpoint
  const api = `${process.env.REACT_APP_API_HOST}/api/admin/business`;

  //==================================
  // Input States
  //==================================

  const [inputName, setInputName] = useState({
    title: "Business Name",
    id: "name",
    required: true,
    is_correct: true,
    type: "text",
    icon: <MdBusiness />,
    error: "Please enter business name!",
    value: "",
  });

  // ✅ Slug Input (Read-only - View Only)
  const [inputSlug, setInputSlug] = useState({
    title: "Slug",
    id: "slug",
    required: false,
    is_correct: true,
    type: "text",
    icon: null,
    error: "",
    value: "",
    readonly: true,
  });

  // ✅ Logo URL Input
  const [inputLogo, setInputLogo] = useState({
    title: "Logo URL",
    id: "logo",
    required: false,
    is_correct: true,
    type: "text",
    icon: <FaImage />,
    error: "",
    value: "",
  });

  const [inputContact, setInputContact] = useState({
    title: "Contact Number",
    id: "contact",
    required: false,
    is_correct: true,
    type: "text",
    icon: <FaBuilding />,
    error: "",
    value: "",
  });

  const [inputAddress, setInputAddress] = useState({
    title: "Address",
    id: "address",
    required: false,
    is_correct: true,
    type: "text",
    icon: null,
    error: "",
    value: "",
  });

  const [inputWebsite, setInputWebsite] = useState({
    title: "Website",
    id: "website",
    required: false,
    is_correct: true,
    type: "text",
    icon: null,
    error: "",
    value: "",
  });

  const [inputDescription, setInputDescription] = useState({
    title: "Description",
    id: "description",
    required: false,
    is_correct: true,
    type: "text",
    icon: null,
    error: "",
    value: "",
  });

  const [inputNote, setInputNote] = useState({
    title: "Note",
    id: "note",
    required: false,
    is_correct: true,
    type: "text",
    icon: null,
    error: "",
    value: "",
  });

  //==================================
  // Load All Businesses for Slug Validation
  //==================================
  async function loadAllBusinesses() {
    try {
      const result = await getAllRequest(
        `${process.env.REACT_APP_API_HOST}/api/admin/business-all`,
        access_token
      );

      if (result?.success && result?.data) {
        setAllBusinesses(result.data?.data);
      }
    } catch (error) {
      console.error("❌ Error loading all businesses:", error);
    }
  }

  //==================================
  // Load Business Data
  //==================================
  useEffect(() => {
    if (businessId) {
      loadBusinessData();
      loadAllBusinesses();
    } else {
      swalToast.toastError("No business found! Please create a business first.", 3000);
      setTimeout(() => {
        navigate("/");
      }, 2000);
    }
  }, [businessId]);

  async function loadBusinessData() {
    setIsLoading(true);
    try {
      const result = await getByIdRequest(
        `${api}/${businessId}`,
        access_token
      );

      console.log("📊 Business Data:", result);

      if (result?.success && result?.data) {
        const data = result.data;

        setInputName((prev) => ({
          ...prev,
          value: data.name || "",
          is_correct: true,
        }));

        setInputSlug((prev) => ({
          ...prev,
          value: data.slug || "",
          is_correct: true,
          error: "",
        }));

        setInputLogo((prev) => ({
          ...prev,
          value: data.logo || "",
          is_correct: true,
        }));

        setInputContact((prev) => ({
          ...prev,
          value: data.contact || "",
          is_correct: true,
        }));

        setInputAddress((prev) => ({
          ...prev,
          value: data.address || "",
          is_correct: true,
        }));

        setInputWebsite((prev) => ({
          ...prev,
          value: data.website || "",
          is_correct: true,
        }));

        setInputDescription((prev) => ({
          ...prev,
          value: data.description || "",
          is_correct: true,
        }));

        setInputNote((prev) => ({
          ...prev,
          value: data.note || "",
          is_correct: true,
        }));

        if (auth && data) {
          const clientData = auth.getClientLogin();
          if (clientData) {
            clientData.data.business_name = data.name;
            clientData.data.business_slug = data.slug;
            clientData.data.business_logo = data.logo || "";
            if (clientData.data.biz) {
              clientData.data.biz = data;
            }
            auth.setClientLogin(clientData);
          }
        }
      } else {
        swalToast.toastError(
          result?.message || "Failed to load business data!",
          3000
        );
      }
    } catch (error) {
      console.error("❌ Error loading business:", error);
      swalToast.toastError("Failed to load business data!", 3000);
    } finally {
      setIsLoading(false);
    }
  }

  //==================================
  // Handle Submit
  //==================================
  const handleSubmit = (e) => {
    e.preventDefault();

    var data = customInputHelper.formValidation([
      { i: inputName, s: setInputName },
    ]);

    if (data.status) {
      updateBusiness(data);
    }
  };

  async function updateBusiness(dataValidation) {
    if (isSubmitting) return;
    setIsSubmitting(true);
    setIsLoading(true);

    const preparedData = {
      name: dataValidation.objectData.name,
      logo: inputLogo.value || "",
      contact: inputContact.value || "",
      address: inputAddress.value || "",
      website: inputWebsite.value || "",
      description: inputDescription.value || "",
      note: inputNote.value || "",
      status: true,
    };

    try {
      const result = await updateRequest(
        `${api}/${businessId}`,
        preparedData,
        access_token
      );

      if (result?.success) {
        swalToast.toastSuccess("Business updated successfully!", 2000);
        
        if (auth) {
          const clientData = auth.getClientLogin();
          if (clientData) {
            clientData.data.business_name = preparedData.name;
            clientData.data.business_logo = preparedData.logo;
            auth.setClientLogin(clientData);
          }
        }

        setIsEditMode(false);
        await loadBusinessData();
        await loadAllBusinesses();
      } else {
        swalToast.toastError(
          result?.message || "Failed to update business!",
          3000
        );
      }
    } catch (error) {
      console.error("❌ Error updating business:", error);
      swalToast.toastError("Failed to update business!", 3000);
    } finally {
      setIsLoading(false);
      setIsSubmitting(false);
    }
  }

  //==================================
  // Handle Cancel Edit
  //==================================
  const handleCancelEdit = () => {
    setIsEditMode(false);
    loadBusinessData();
  };

  //==================================
  // View
  //==================================
  return (
    <>
      {/* ✅ Loading - Outside container, on top of everything */}
      <Loading is_loading={isLoading} />

      <form hidden={isLoading} ref={formRef} onSubmit={handleSubmit}>
        <div className="container defualt_White_Shadow_Theme">
          <RowBreaker break={2} />

          <div className="row">
            <div className="col-md-12">
              <Title
                mode="custom"
                icons={<FaBuilding />}
                title={isEditMode ? "Edit Business" : "Business Information"}
              />
            </div>
          </div>

          <RowBreaker />

          {/* ===== VIEW MODE ===== */}
          {!isEditMode && (
            <>
              <div className="row">
                <div className="col-md-12 text-end">
                  <button
                    type="button"
                    className="btn btn-primary"
                    onClick={() => setIsEditMode(true)}
                    style={{
                      background: "linear-gradient(135deg, #CC4400, #E85D04)",
                      border: "none",
                      padding: "10px 30px",
                      borderRadius: "8px",
                      color: "#fff",
                      fontWeight: "600",
                    }}
                  >
                    <i className="fas fa-edit me-2"></i> Edit Business
                  </button>
                </div>
              </div>
              <RowBreaker />
            </>
          )}

          {/* Business Information Cards */}
          <div className="row">
            <div className="col-md-12">
              <h5 style={{ color: "#E85D04" }}>Business Details</h5>
              <hr style={{ borderColor: "#2D1200" }} />
            </div>
          </div>

          {/* ✅ Business ID - Moved to Top */}
          {businessId && (
            <>
              <div className="row">
                <div className="col-md-12">
                  <div style={{
                    background: "rgba(204, 68, 0, 0.08)",
                    border: "1px solid rgba(204, 68, 0, 0.15)",
                    borderRadius: "8px",
                    padding: "10px 16px",
                    marginBottom: "16px"
                  }}>
                    <small style={{ color: "#CC7733" }}>
                      <strong>Business ID:</strong> {businessId}
                    </small>
                  </div>
                </div>
              </div>
            </>
          )}

          {/* ✅ Slug Display - Styled Box */}
          <div className="row">
            <div className="col-md-12">
              <div style={{
                background: "rgba(204, 68, 0, 0.08)",
                border: "1px solid rgba(204, 68, 0, 0.15)",
                borderRadius: "8px",
                padding: "10px 16px",
                marginBottom: "16px"
              }}>
                <small style={{ color: "#CC7733" }}>
                  <strong>Slug:</strong> {inputSlug.value || "N/A"}
                </small>
              </div>
            </div>
          </div>
          <RowBreaker />

          {/* Row 1: Business Name */}
          <div className="row">
            <div className="col-md-12">
              <CustomInput
                event={(action, e) => {
                  setInputName((prev) => ({
                    ...prev,
                    value: e,
                    is_correct: true,
                  }));
                }}
                props={{ 
                  input: inputName, 
                  mode: isEditMode ? "edit" : "view" 
                }}
              />
            </div>
          </div>

          {/* Row 2: Slug (Hidden - View Only) */}
          <div hidden className="row">
            <div className="col-md-12">
              <CustomInput
                event={(action, e) => {}}
                props={{ 
                  input: inputSlug, 
                  mode: "view"
                }}
              />
            </div>
          </div>

          <RowBreaker />

          {/* Row 3: Logo URL & Contact */}
          <div className="row">
            <div className="col-md-6">
              <CustomInput
                event={(action, e) => {
                  setInputLogo((prev) => ({
                    ...prev,
                    value: e,
                    is_correct: true,
                  }));
                }}
                props={{ 
                  input: inputLogo, 
                  mode: isEditMode ? "edit" : "view" 
                }}
              />
            </div>
            <div className="col-md-6">
              <CustomInput
                event={(action, e) => {
                  setInputContact((prev) => ({
                    ...prev,
                    value: e,
                    is_correct: true,
                  }));
                }}
                props={{ 
                  input: inputContact, 
                  mode: isEditMode ? "edit" : "view" 
                }}
              />
            </div>
          </div>

          <RowBreaker />

          {/* Row 4: Address & Website */}
          <div className="row">
            <div className="col-md-6">
              <CustomInput
                event={(action, e) => {
                  setInputAddress((prev) => ({
                    ...prev,
                    value: e,
                    is_correct: true,
                  }));
                }}
                props={{ 
                  input: inputAddress, 
                  mode: isEditMode ? "edit" : "view" 
                }}
              />
            </div>
            <div className="col-md-6">
              <CustomInput
                event={(action, e) => {
                  setInputWebsite((prev) => ({
                    ...prev,
                    value: e,
                    is_correct: true,
                  }));
                }}
                props={{ 
                  input: inputWebsite, 
                  mode: isEditMode ? "edit" : "view" 
                }}
              />
            </div>
          </div>

          <RowBreaker />

          {/* Row 5: Description & Note */}
          <div className="row">
            <div className="col-md-6">
              <CustomInput
                event={(action, e) => {
                  setInputDescription((prev) => ({
                    ...prev,
                    value: e,
                    is_correct: true,
                  }));
                }}
                props={{ 
                  input: inputDescription, 
                  mode: isEditMode ? "edit" : "view" 
                }}
              />
            </div>
            <div className="col-md-6">
              <CustomInput
                event={(action, e) => {
                  setInputNote((prev) => ({
                    ...prev,
                    value: e,
                    is_correct: true,
                  }));
                }}
                props={{ 
                  input: inputNote, 
                  mode: isEditMode ? "edit" : "view" 
                }}
              />
            </div>
          </div>

          <RowBreaker break={2} />

          {/* ===== EDIT MODE BUTTONS ===== */}
          {isEditMode && (
            <div className="row">
              <div className="col-md-12">
                <button
                  type="submit"
                  className="btn btn-success me-3"
                  disabled={isSubmitting}
                  style={{
                    background: "linear-gradient(135deg, #CC4400, #E85D04)",
                    border: "none",
                    padding: "12px 40px",
                    borderRadius: "8px",
                    color: "#fff",
                    fontWeight: "600",
                    minWidth: "150px",
                  }}
                >
                  {isSubmitting ? (
                    <>
                      <span className="spinner-border spinner-border-sm me-2"></span>
                      Saving...
                    </>
                  ) : (
                    <>
                      <i className="fas fa-save me-2"></i> Save Changes
                    </>
                  )}
                </button>
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={handleCancelEdit}
                  style={{
                    background: "transparent",
                    border: "2px solid #CC7733",
                    padding: "12px 40px",
                    borderRadius: "8px",
                    color: "#CC7733",
                    fontWeight: "600",
                  }}
                >
                  <i className="fas fa-times me-2"></i> Cancel
                </button>
              </div>
            </div>
          )}

          <RowBreaker break={2} />
        </div>
      </form>
    </>
  );
}

export default Index;