// src/page/multiboard/Index.jsx
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";

// Component
import Title from "../../../component/Title/Title.component";
import DataTableCustom from "../../../component/DataTable/datatable.component";
import RowBreaker from "../../../component/Boostramp/RowBreaker.component";

// Script
import DatatableScript from "../../../component/DataTable/datatable.script";
import RouteScript from "../../../route/route.script";
import {
  getAllRequest,
  updateRequest,
  deleteRequest,
  postRequest,
  getByIdRequest,
} from "../../../util/request_api";
import SwalToast from "../../../component/SwalToast/SwalToast.js";
import { confirmDelete, confirmAction } from "../../../component/SwalToast/SwalAlert.js";

// Icons
import { FaExternalLinkAlt, FaCopy, FaTimes, FaPlus, FaLock } from "react-icons/fa";

function MultiBoardIndex({ auth }) {
  //===============================================
  // Declaration
  const routeScript = new RouteScript();
  const navigate = useNavigate();
  const swalToast = new SwalToast();

  // Backend
  const api = `${process.env.REACT_APP_API_HOST}/api/admin/multiboard`;
  const access_token = auth?.getClientLogin()?.data?.access_token;
  const businessId = auth?.getClientLogin()?.data?.biz?._id;

  //**************************************/
  // Table Setup
  const [isLoading, setIsLoading] = useState(true);
  const [data, setData] = useState([]);
  const [dataCount, setDataCount] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [searchValue, setSearchValue] = useState("");
  const [query, setQuery] = useState("");
  const [errorGetData, setErrorGetData] = useState({
    status: false,
    message: "",
  });
  const [isSwitchPageFilter, setIsSwitchPageFilter] = useState(false);
  
  // License state
  const [hasActiveLicense, setHasActiveLicense] = useState(false);
  const [isTrialMode, setIsTrialMode] = useState(true);
  const [isLoadingLicense, setIsLoadingLicense] = useState(true);
  
  // Create Modal States
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    screen_type: 1,
    screens: [
      { url: "", name: "" }
    ],
    note: "",
    status: true,
  });
  const [formErrors, setFormErrors] = useState({});

  // ⭐ Auto-refresh control - set to true to enable, false to disable
  const ENABLE_AUTO_REFRESH = true;
  const AUTO_REFRESH_INTERVAL = 30000;

  //===============================================
  // Check License Status
  //===============================================
  const checkLicenseStatus = async () => {
    if (!businessId || !access_token) {
      setIsLoadingLicense(false);
      return;
    }

    try {
      const result = await getByIdRequest(
        `${process.env.REACT_APP_API_HOST}/api/admin/business/${businessId}`,
        access_token
      );

      if (result?.success) {
        const business = result.data;
        const hasLicense = business.license_key_latest && business.license_key_expired_date;
        
        if (hasLicense) {
          const now = new Date();
          const expireDate = new Date(business.license_key_expired_date);
          const isExpired = expireDate <= now;
          setHasActiveLicense(!isExpired);
          setIsTrialMode(false);
        } else {
          // No license - trial mode
          setHasActiveLicense(false);
          setIsTrialMode(true);
        }
      }
    } catch (error) {
      console.error("❌ Error checking license:", error);
    } finally {
      setIsLoadingLicense(false);
    }
  };

  //===============================================
  // Check license on mount and when data refreshes
  //===============================================
  useEffect(() => {
    checkLicenseStatus();
  }, [businessId, access_token]);

  //===============================================
  // Columns
  //===============================================
  const [columns, setColumns] = useState([
    {
      defualt: true,
      omit: false,
      name: "Board Name",
      selector: (row) => row.name,
      sortable: true,
    },
    {
      defualt: false,
      omit: false,
      name: "Screen Type",
      selector: (row) => {
        const screenMap = {
          1: "1 Screen",
          2: "2 Screens",
          3: "2 Screens",
          4: "3 Screens",
          5: "3 Screens",
          6: "4 Screens",
        };
        return screenMap[row.screen_type] || `${row.screen_type} Screens`;
      },
      sortable: true,
      width: "120px",
    },
    {
      defualt: false,
      omit: false,
      name: "Screens",
      selector: (row) => {
        return (
          <div style={{ display: "flex", flexDirection: "column", gap: "4px" }}>
            {row.screens && row.screens.map((screen, index) => (
              <div key={index} style={{ 
                display: "flex", 
                alignItems: "center", 
                gap: "6px",
                fontSize: "13px",
                color: "#4A3729",
              }}>
                <span style={{ fontWeight: "600", minWidth: "20px" }}>{index + 1}.</span>
                <span style={{ maxWidth: "150px", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                  {screen.name}
                </span>
                <a 
                  href={screen.url} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  onClick={(e) => e.stopPropagation()}
                  style={{ 
                    color: "#2196F3", 
                    fontSize: "14px",
                    textDecoration: "none",
                    display: "flex",
                    alignItems: "center",
                    gap: "3px",
                    transition: "color 0.3s",
                  }}
                  onMouseEnter={(e) => {
                    e.target.style.color = "#0a7ae0";
                  }}
                  onMouseLeave={(e) => {
                    e.target.style.color = "#2196F3";
                  }}
                  title={`Open ${screen.name}`}
                >
                  <FaExternalLinkAlt size={12} />
                </a>
              </div>
            ))}
          </div>
        );
      },
      sortable: false,
      width: "250px",
    },
    {
      width: "140px",
      defualt: false,
      omit: false,
      name: "Screen URL",
      selector: (row) => {
        const url = row.public_url_board || "N/A";
        const fullUrl = `${window.location.origin}/public/${url}`;
        return (
          <button
            onClick={(e) => {
              e.stopPropagation();
              copyToClipboard(fullUrl);
            }}
            style={{
              background: "transparent",
              border: "none",
              cursor: "pointer",
              color: "#E85D04",
              padding: "4px 8px",
              borderRadius: "4px",
              display: "flex",
              alignItems: "center",
              gap: "4px",
              fontSize: "12px",
              transition: "all 0.3s ease",
            }}
            onMouseEnter={(e) => {
              e.target.style.backgroundColor = "rgba(232, 93, 4, 0.1)";
              e.target.style.color = "#CC4400";
            }}
            onMouseLeave={(e) => {
              e.target.style.backgroundColor = "transparent";
              e.target.style.color = "#E85D04";
            }}
            title="Copy public URL"
          >
            <FaCopy size={14} />
            Copy
          </button>
        );
      },
    },
    {
      defualt: false,
      omit: true,
      name: "Description",
      selector: (row) => row.description || "N/A",
      sortable: true,
    },
    {
      defualt: false,
      omit: true,
      name: "Current Screen",
      selector: (row) => {
        const currentIndex = row.remote_current || 0;
        const currentScreen = row.screens?.[currentIndex];
        return currentScreen ? (
          <span style={{ 
            color: "#E85D04", 
            fontWeight: "600",
            fontSize: "14px"
          }}>
            {currentIndex + 1}. {currentScreen.name}
          </span>
        ) : (
          "N/A"
        );
      },
      sortable: true,
      width: "150px",
    },
    {
      defualt: false,
      omit: true,
      name: "Created By",
      selector: (row) => {
        if (!row.created_by) return "N/A";
        return `${row.created_by.firstname || ""} ${row.created_by.lastname || ""}`.trim() || "N/A";
      },
      sortable: true,
    },
    {
      defualt: false,
      omit: true,
      name: "Created Date",
      selector: (row) => {
        if (!row.created_date) return "N/A";
        const date = new Date(row.created_date);
        return date.toLocaleString();
      },
      sortable: true,
    },
    {
      defualt: false,
      omit: true,
      name: "Note",
      selector: (row) => row.note || "N/A",
      sortable: true,
    },
  ]);

  //===============================================
  // Copy to Clipboard Function
  //===============================================
  const copyToClipboard = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      swalToast.toastSuccess("URL copied to clipboard!", 2000);
    } catch (err) {
      const textArea = document.createElement("textarea");
      textArea.value = text;
      document.body.appendChild(textArea);
      textArea.select();
      try {
        document.execCommand("copy");
        swalToast.toastSuccess("URL copied to clipboard!", 2000);
      } catch (e) {
        swalToast.toastError("Failed to copy URL!", 3000);
      }
      document.body.removeChild(textArea);
    }
  };

  function columnClicked(setColumns, e) {
    setColumns((prev) =>
      prev.map((col) =>
        col.name === e.title ? { ...col, omit: !e.value } : col
      )
    );
  }

  const script = new DatatableScript(
    columns,
    dataCount,
    setDataCount,
    data,
    setData,
    isLoading,
    setIsLoading,
    pageSize,
    setPageSize,
    currentPage,
    setCurrentPage,
    isSwitchPageFilter,
    setIsSwitchPageFilter,
    searchValue,
    setSearchValue,
  );

  //===============================================
  // Loading
  useEffect(() => {
    const timeout = setTimeout(() => {
      getData();
    }, 400);

    return () => clearTimeout(timeout);
  }, [pageSize, currentPage, searchValue, query]);

  // ⭐ Auto-refresh timer
  useEffect(() => {
    if (!ENABLE_AUTO_REFRESH) return;

    const refreshInterval = setInterval(() => {
      getData();
    }, AUTO_REFRESH_INTERVAL);

    return () => clearInterval(refreshInterval);
  }, [pageSize, currentPage, searchValue, query]);

  async function getData() {
    try {
      const result = await getAllRequest(`${api}`, access_token, {
        page: currentPage,
        limit: pageSize,
        q: searchValue,
        q_key: JSON.stringify(["name", "description", "public_url_board"]),
        sort: "created_date",
        order: "desc",
      });

      if (result?.success) {
        setData(result.data?.data || result.data || []);
        setDataCount(result.data?.pagination?.total || 0);
      } else {
        setErrorGetData({
          status: true,
          message: result?.message || "Failed to load data!",
        });
      }
    } catch (error) {
      console.error("Error loading multiboards:", error);
      setErrorGetData({
        status: true,
        message: "Failed to load data!",
      });
    } finally {
      setIsLoading(false);
    }
  }

  //===============================================
  // Create Form Handlers
  //===============================================
  const getScreenCount = (screenType) => {
    const screenMap = {
      1: 1,
      2: 2,
      3: 2,
      4: 3,
      5: 3,
      6: 4,
    };
    return screenMap[screenType] || 1;
  };

  const handleCreateChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData({
      ...formData,
      [name]: type === "checkbox" ? checked : value,
    });
    if (formErrors[name]) {
      setFormErrors({ ...formErrors, [name]: "" });
    }
  };

  const handleScreenChange = (index, field, value) => {
    const updatedScreens = [...formData.screens];
    updatedScreens[index][field] = value;
    setFormData({ ...formData, screens: updatedScreens });
  };

  const handleScreenTypeChange = (e) => {
    const screenType = parseInt(e.target.value);
    const screenCount = getScreenCount(screenType);
    const currentScreens = formData.screens;
    
    let updatedScreens = [...currentScreens];
    if (updatedScreens.length < screenCount) {
      for (let i = updatedScreens.length; i < screenCount; i++) {
        updatedScreens.push({ url: "", name: "" });
      }
    } else if (updatedScreens.length > screenCount) {
      updatedScreens = updatedScreens.slice(0, screenCount);
    }
    
    setFormData({
      ...formData,
      screen_type: screenType,
      screens: updatedScreens,
    });
  };

  const validateCreateForm = () => {
    const errors = {};
    if (!formData.name.trim()) {
      errors.name = "Board name is required!";
    }
    if (!formData.screen_type) {
      errors.screen_type = "Screen type is required!";
    }
    
    // Validate each screen
    formData.screens.forEach((screen, index) => {
      if (!screen.url.trim()) {
        errors[`screen_${index}_url`] = `Screen ${index + 1} URL is required!`;
      }
      if (!screen.name.trim()) {
        errors[`screen_${index}_name`] = `Screen ${index + 1} name is required!`;
      }
    });
    
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    
    // ✅ Check if has active license or trial mode
    if (!hasActiveLicense && isTrialMode) {
      // Show trial mode lock message
      confirmAction(
        {
          title: "Trial Mode - License Required",
          text: "You are currently in trial mode. Please activate a license to create multi-boards.",
        },
        () => {
          navigate("/admin/activate-license");
        }
      );
      return;
    }

    if (!validateCreateForm()) {
      return;
    }

    setIsCreating(true);
    try {
      const result = await postRequest(api, formData, access_token);
      
      if (result?.success) {
        swalToast.toastSuccess("Multiboard created successfully!", 3000);
        setShowCreateModal(false);
        setFormData({
          name: "",
          description: "",
          screen_type: 1,
          screens: [{ url: "", name: "" }],
          note: "",
          status: true,
        });
        getData();
      } else {
        swalToast.toastError(
          result?.message || "Failed to create multiboard!",
          3000
        );
      }
    } catch (error) {
      console.error("Error creating multiboard:", error);
      swalToast.toastError("Failed to create multiboard!", 3000);
    } finally {
      setIsCreating(false);
    }
  };

  //===============================================
  // Action
  function actionButtonDataTable(e) {
    if (e.action === "create") {
      // ✅ Check license before opening create modal
      if (!hasActiveLicense && isTrialMode) {
        confirmAction(
          {
            title: "Trial Mode - License Required",
            text: "You are currently in trial mode. Please activate a license to create multi-boards.",
          },
          () => {
            navigate("/admin/activate-license");
          }
        );
        return;
      }
      setShowCreateModal(true);
    } else if (e.action === "delete") {
      confirmDelete(
        {
          title: `Multiboard: ${e.data.name}`,
        },
        async () => {
          setIsLoading(true);
          const result = await deleteRequest(
            `${api}/${e.data._id}`,
            access_token
          );
          if (result?.success) {
            swalToast.toastSuccess("Multiboard deleted successfully!", 3000);
            getData();
          } else {
            swalToast.toastError(
              result?.message || "Failed to delete multiboard!",
              3000
            );
            setIsLoading(false);
          }
        }
      );
    }
  }

  async function actionChangeDataTable(row, e) {
    setData(
      data.map((item) => {
        if (item._id === row._id) {
          item.status = e.target.checked;
        }
        return item;
      })
    );
    
    await updateRequest(
      `${api}/${row._id}`,
      {
        status: e.target.checked,
      },
      access_token
    );
  }

  //===============================================
  // View
  return (
    <div>
      <div className="container defualt_White_Shadow_Theme">
        <RowBreaker />
        <div className="row">
          <div className="col-md-12">
            <Title mode={"list"} title={"MultiBoard List"} />
          </div>
        </div>
        <div className="row">
          <div className="col-md-12">
            {/* ✅ Trial Mode Banner - Above the table */}
            {!isLoadingLicense && isTrialMode && !hasActiveLicense && (
              <div style={{
                background: "#fff3e0",
                border: "2px solid #FF9800",
                borderRadius: "8px",
                padding: "12px 20px",
                marginBottom: "16px",
                display: "flex",
                alignItems: "center",
                justifyContent: "space-between",
                flexWrap: "wrap",
                gap: "10px",
              }}>
                <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
                  <FaLock style={{ color: "#FF9800", fontSize: "20px" }} />
                  <span style={{ color: "#5D4037", fontWeight: "600", fontFamily: "'Inter', sans-serif" }}>
                    ⚠️ Trial Mode - You are currently in trial mode. 
                    <span style={{ fontWeight: "400", color: "#8D7A6B" }}>
                      {" "}Activate a license to create multi-boards.
                    </span>
                  </span>
                </div>
                <a 
                  href="/admin/activate-license"
                  style={{
                    background: "linear-gradient(135deg, #E85D04, #CC4400)",
                    color: "#fff",
                    padding: "6px 16px",
                    borderRadius: "6px",
                    textDecoration: "none",
                    fontWeight: "600",
                    fontSize: "13px",
                    fontFamily: "'Inter', sans-serif",
                    whiteSpace: "nowrap",
                  }}
                >
                  Activate License
                </a>
              </div>
            )}

            <DataTableCustom
              advanceSearchChange={(action, e) => {
                columnClicked(setColumns, e);
              }}
              advanceSearch={false}
              advanceComponent={null}
              onChangeStatus={(row, e) => {
                actionChangeDataTable(row, e);
              }}
              onChangePage={script.handlePageChange}
              onSearch={script.handleSearchChange}
              onClick={(e, data) => {
                actionButtonDataTable(e);
              }}
              props={{
                errorGetData: errorGetData,
                show_loading: isLoading,
                header: {
                  show_create: true,
                },
                columns: columns,
                data: data,
                pagination: {
                  currentPage: currentPage,
                  rowsPerPage: pageSize,
                  count: dataCount,
                },
                show_status: true,
                actionButton: {
                  show_view: { show: false, link: null },
                  show_edit: { show: false, link: "#" },
                  show_delete: { show: true, link: "#" },
                },
              }}
            />
          </div>
        </div>
      </div>

      {/* Create Modal */}
      {showCreateModal && (
        <div className="modal-overlay" style={{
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
        }}>
          <div className="modal-content" style={{
            backgroundColor: "#fff",
            borderRadius: "12px",
            maxWidth: "700px",
            width: "100%",
            maxHeight: "90vh",
            overflow: "auto",
            boxShadow: "0 10px 40px rgba(0,0,0,0.2)",
            position: "relative",
          }}>
            {/* Close Button */}
            <button
              onClick={() => setShowCreateModal(false)}
              style={{
                position: "absolute",
                top: "15px",
                right: "20px",
                background: "transparent",
                border: "none",
                fontSize: "24px",
                cursor: "pointer",
                color: "#8D7A6B",
                transition: "color 0.3s",
                zIndex: 10,
              }}
              onMouseEnter={(e) => e.target.style.color = "#5D4037"}
              onMouseLeave={(e) => e.target.style.color = "#8D7A6B"}
            >
              <FaTimes />
            </button>

            {/* Header */}
            <div style={{
              padding: "24px 30px 20px",
              borderBottom: "2px solid #f0ece8",
            }}>
              <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
                <div style={{
                  width: "40px",
                  height: "40px",
                  borderRadius: "8px",
                  background: "linear-gradient(135deg, #E85D04, #CC4400)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  color: "#fff",
                  fontSize: "20px",
                }}>
                  <FaPlus />
                </div>
                <div>
                  <h2 style={{
                    margin: 0,
                    color: "#5D4037",
                    fontSize: "24px",
                    fontWeight: "700",
                    fontFamily: "'Inter', sans-serif",
                  }}>
                    Create MultiBoard
                  </h2>
                  <p style={{
                    margin: "4px 0 0",
                    color: "#8D7A6B",
                    fontSize: "14px",
                    fontFamily: "'Inter', sans-serif",
                  }}>
                    Fill in the details to create a new multiboard
                  </p>
                </div>
              </div>
            </div>

            {/* Form */}
            <form onSubmit={handleCreateSubmit} style={{ padding: "30px" }}>
              {/* Board Name */}
              <div style={{ marginBottom: "20px" }}>
                <label style={{
                  display: "block",
                  marginBottom: "6px",
                  color: "#5D4037",
                  fontSize: "14px",
                  fontWeight: "600",
                  fontFamily: "'Inter', sans-serif",
                }}>
                  Board Name <span style={{ color: "#e74c3c" }}>*</span>
                </label>
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleCreateChange}
                  placeholder="Enter board name"
                  style={{
                    width: "100%",
                    padding: "10px 14px",
                    border: `1px solid ${formErrors.name ? "#e74c3c" : "#ddd"}`,
                    borderRadius: "6px",
                    fontSize: "15px",
                    fontFamily: "'Inter', sans-serif",
                    transition: "border-color 0.3s",
                    outline: "none",
                  }}
                  onFocus={(e) => {
                    if (!formErrors.name) {
                      e.target.style.borderColor = "#E85D04";
                    }
                  }}
                  onBlur={(e) => {
                    if (!formErrors.name) {
                      e.target.style.borderColor = "#ddd";
                    }
                  }}
                />
                {formErrors.name && (
                  <p style={{
                    margin: "4px 0 0",
                    color: "#e74c3c",
                    fontSize: "13px",
                    fontFamily: "'Inter', sans-serif",
                  }}>
                    {formErrors.name}
                  </p>
                )}
              </div>

              {/* Description */}
              <div style={{ marginBottom: "20px" }}>
                <label style={{
                  display: "block",
                  marginBottom: "6px",
                  color: "#5D4037",
                  fontSize: "14px",
                  fontWeight: "600",
                  fontFamily: "'Inter', sans-serif",
                }}>
                  Description
                </label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleCreateChange}
                  placeholder="Enter board description"
                  rows="2"
                  style={{
                    width: "100%",
                    padding: "10px 14px",
                    border: "1px solid #ddd",
                    borderRadius: "6px",
                    fontSize: "15px",
                    fontFamily: "'Inter', sans-serif",
                    resize: "vertical",
                    transition: "border-color 0.3s",
                    outline: "none",
                  }}
                  onFocus={(e) => e.target.style.borderColor = "#E85D04"}
                  onBlur={(e) => e.target.style.borderColor = "#ddd"}
                />
              </div>

              {/* Screen Type */}
              <div style={{ marginBottom: "20px" }}>
                <label style={{
                  display: "block",
                  marginBottom: "6px",
                  color: "#5D4037",
                  fontSize: "14px",
                  fontWeight: "600",
                  fontFamily: "'Inter', sans-serif",
                }}>
                  Screen Type <span style={{ color: "#e74c3c" }}>*</span>
                </label>
                <select
                  name="screen_type"
                  value={formData.screen_type}
                  onChange={handleScreenTypeChange}
                  style={{
                    width: "100%",
                    padding: "10px 14px",
                    border: `1px solid ${formErrors.screen_type ? "#e74c3c" : "#ddd"}`,
                    borderRadius: "6px",
                    fontSize: "15px",
                    fontFamily: "'Inter', sans-serif",
                    transition: "border-color 0.3s",
                    outline: "none",
                    backgroundColor: "#fff",
                  }}
                >
                  <option value={1}>1 Screen</option>
                  <option value={2}>2 Screens</option>
                  <option value={3}>2 Screens (V2)</option>
                  <option value={4}>3 Screens</option>
                  <option value={5}>3 Screens (V2)</option>
                  <option value={6}>4 Screens</option>
                </select>
                {formErrors.screen_type && (
                  <p style={{
                    margin: "4px 0 0",
                    color: "#e74c3c",
                    fontSize: "13px",
                    fontFamily: "'Inter', sans-serif",
                  }}>
                    {formErrors.screen_type}
                  </p>
                )}
              </div>

              {/* Screens */}
              <div style={{ marginBottom: "20px" }}>
                <label style={{
                  display: "block",
                  marginBottom: "10px",
                  color: "#5D4037",
                  fontSize: "14px",
                  fontWeight: "600",
                  fontFamily: "'Inter', sans-serif",
                }}>
                  Screens <span style={{ color: "#e74c3c" }}>*</span>
                </label>
                {formData.screens.map((screen, index) => (
                  <div key={index} style={{
                    border: "1px solid #e8e0d8",
                    borderRadius: "6px",
                    padding: "16px",
                    marginBottom: "12px",
                    background: "#faf7f5",
                  }}>
                    <div style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      marginBottom: "10px",
                    }}>
                      <span style={{
                        fontWeight: "600",
                        color: "#5D4037",
                        fontSize: "14px",
                        fontFamily: "'Inter', sans-serif",
                      }}>
                        Screen {index + 1}
                      </span>
                    </div>
                    <div style={{ marginBottom: "10px" }}>
                      <input
                        type="text"
                        placeholder={`Screen ${index + 1} Name`}
                        value={screen.name}
                        onChange={(e) => handleScreenChange(index, "name", e.target.value)}
                        style={{
                          width: "100%",
                          padding: "8px 12px",
                          border: `1px solid ${formErrors[`screen_${index}_name`] ? "#e74c3c" : "#ddd"}`,
                          borderRadius: "4px",
                          fontSize: "14px",
                          fontFamily: "'Inter', sans-serif",
                          transition: "border-color 0.3s",
                          outline: "none",
                          marginBottom: "8px",
                        }}
                        onFocus={(e) => {
                          if (!formErrors[`screen_${index}_name`]) {
                            e.target.style.borderColor = "#E85D04";
                          }
                        }}
                        onBlur={(e) => {
                          if (!formErrors[`screen_${index}_name`]) {
                            e.target.style.borderColor = "#ddd";
                          }
                        }}
                      />
                      {formErrors[`screen_${index}_name`] && (
                        <p style={{
                          margin: "2px 0 0",
                          color: "#e74c3c",
                          fontSize: "12px",
                          fontFamily: "'Inter', sans-serif",
                        }}>
                          {formErrors[`screen_${index}_name`]}
                        </p>
                      )}
                      <input
                        type="text"
                        placeholder={`Screen ${index + 1} URL`}
                        value={screen.url}
                        onChange={(e) => handleScreenChange(index, "url", e.target.value)}
                        style={{
                          width: "100%",
                          padding: "8px 12px",
                          border: `1px solid ${formErrors[`screen_${index}_url`] ? "#e74c3c" : "#ddd"}`,
                          borderRadius: "4px",
                          fontSize: "14px",
                          fontFamily: "'Inter', sans-serif",
                          transition: "border-color 0.3s",
                          outline: "none",
                        }}
                        onFocus={(e) => {
                          if (!formErrors[`screen_${index}_url`]) {
                            e.target.style.borderColor = "#E85D04";
                          }
                        }}
                        onBlur={(e) => {
                          if (!formErrors[`screen_${index}_url`]) {
                            e.target.style.borderColor = "#ddd";
                          }
                        }}
                      />
                      {formErrors[`screen_${index}_url`] && (
                        <p style={{
                          margin: "2px 0 0",
                          color: "#e74c3c",
                          fontSize: "12px",
                          fontFamily: "'Inter', sans-serif",
                        }}>
                          {formErrors[`screen_${index}_url`]}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* Note */}
              <div style={{ marginBottom: "20px" }}>
                <label style={{
                  display: "block",
                  marginBottom: "6px",
                  color: "#5D4037",
                  fontSize: "14px",
                  fontWeight: "600",
                  fontFamily: "'Inter', sans-serif",
                }}>
                  Note
                </label>
                <textarea
                  name="note"
                  value={formData.note}
                  onChange={handleCreateChange}
                  placeholder="Enter any notes"
                  rows="2"
                  style={{
                    width: "100%",
                    padding: "10px 14px",
                    border: "1px solid #ddd",
                    borderRadius: "6px",
                    fontSize: "15px",
                    fontFamily: "'Inter', sans-serif",
                    resize: "vertical",
                    transition: "border-color 0.3s",
                    outline: "none",
                  }}
                  onFocus={(e) => e.target.style.borderColor = "#E85D04"}
                  onBlur={(e) => e.target.style.borderColor = "#ddd"}
                />
              </div>

              {/* Status */}
              <div style={{ marginBottom: "24px" }}>
                <label style={{
                  display: "flex",
                  alignItems: "center",
                  gap: "10px",
                  color: "#5D4037",
                  fontSize: "14px",
                  fontWeight: "600",
                  fontFamily: "'Inter', sans-serif",
                  cursor: "pointer",
                }}>
                  <input
                    type="checkbox"
                    name="status"
                    checked={formData.status}
                    onChange={handleCreateChange}
                    style={{
                      width: "18px",
                      height: "18px",
                      cursor: "pointer",
                      accentColor: "#E85D04",
                    }}
                  />
                  Active Status
                </label>
                <p style={{
                  margin: "4px 0 0 28px",
                  color: "#8D7A6B",
                  fontSize: "13px",
                  fontFamily: "'Inter', sans-serif",
                }}>
                  Enable this multiboard to be publicly accessible
                </p>
              </div>

              {/* Buttons */}
              <div style={{
                display: "flex",
                gap: "12px",
                justifyContent: "flex-end",
                borderTop: "1px solid #f0ece8",
                paddingTop: "20px",
              }}>
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  style={{
                    padding: "10px 24px",
                    background: "transparent",
                    color: "#8D7A6B",
                    border: "2px solid #ddd",
                    borderRadius: "6px",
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
                  type="submit"
                  disabled={isCreating}
                  style={{
                    padding: "10px 30px",
                    background: "linear-gradient(135deg, #E85D04, #CC4400)",
                    color: "#fff",
                    border: "none",
                    borderRadius: "6px",
                    cursor: isCreating ? "not-allowed" : "pointer",
                    fontSize: "15px",
                    fontWeight: "600",
                    fontFamily: "'Inter', sans-serif",
                    transition: "transform 0.2s, box-shadow 0.2s",
                    opacity: isCreating ? 0.7 : 1,
                  }}
                  onMouseEnter={(e) => {
                    if (!isCreating) {
                      e.target.style.transform = "translateY(-2px)";
                      e.target.style.boxShadow = "0 4px 15px rgba(232, 93, 4, 0.3)";
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!isCreating) {
                      e.target.style.transform = "translateY(0)";
                      e.target.style.boxShadow = "none";
                    }
                  }}
                >
                  {isCreating ? "Creating..." : "Create MultiBoard"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default MultiBoardIndex;