// src/page/board-schedule/Index.jsx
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
import { FaCopy, FaTimes, FaLock } from "react-icons/fa";

function BoardScheduleIndex({ auth }) {
  //===============================================
  // Declaration
  const routeScript = new RouteScript();
  const navigate = useNavigate();
  const swalToast = new SwalToast();

  // Backend
  const api = `${process.env.REACT_APP_API_HOST}/api/admin/board-schedule`;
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
    expired_date: "",
    note: "",
    status: true,
  });
  const [formErrors, setFormErrors] = useState({});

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

  useEffect(() => {
    checkLicenseStatus();
  }, [businessId, access_token]);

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
      name: "Public URL",
      selector: (row) => {
        const url = row.public_url || "N/A";
        const fullUrl = `${window.location.origin}/public/${url}`;
        return (
          <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
            <span style={{ 
              fontSize: "13px",
              color: "#4A3729",
              maxWidth: "200px",
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
              display: "inline-block"
            }}>
              {/* {url} */}
            </span>
            {url !== "N/A" && (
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
            )}
          </div>
        );
      },
      sortable: true,
      width: "300px",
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
      name: "Expired Date",
      selector: (row) => {
        if (!row.expired_date) return "N/A";
        const date = new Date(row.expired_date);
        return date.toLocaleString();
      },
      sortable: true,
    },
    {
      defualt: false,
      omit: true,
      name: "Is Expired",
      selector: (row) => {
        const now = new Date();
        const expiredDate = new Date(row.expired_date);
        const isExpired = expiredDate <= now;
        return (
          <span style={{
            color: isExpired ? "#e74c3c" : "#4CAF50",
            fontWeight: "600",
          }}>
            {isExpired ? "Yes" : "No"}
          </span>
        );
      },
      sortable: true,
    },
    {
      defualt: false,
      omit: true,
      name: "Views",
      selector: (row) => row.views || 0,
      sortable: true,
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

  async function getData() {
    try {
      const result = await getAllRequest(`${api}`, access_token, {
        page: currentPage,
        limit: pageSize,
        q: searchValue,
        q_key: JSON.stringify(["name", "description", "public_url"]),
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
      console.error("Error loading board schedules:", error);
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

  const validateCreateForm = () => {
    const errors = {};
    if (!formData.name.trim()) {
      errors.name = "Board name is required!";
    }
    if (!formData.expired_date) {
      errors.expired_date = "Expired date is required!";
    }
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    
    // ✅ Check if has active license or trial mode
    if (!hasActiveLicense && isTrialMode) {
      confirmAction(
        {
          title: "Trial Mode - License Required",
          text: "You are currently in trial mode. Please activate a license to create board schedules.",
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
        swalToast.toastSuccess("Board schedule created successfully!", 3000);
        setShowCreateModal(false);
        setFormData({
          name: "",
          description: "",
          expired_date: "",
          note: "",
          status: true,
        });
        getData();
      } else {
        swalToast.toastError(
          result?.message || "Failed to create board schedule!",
          3000
        );
      }
    } catch (error) {
      console.error("Error creating board schedule:", error);
      swalToast.toastError("Failed to create board schedule!", 3000);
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
            text: "You are currently in trial mode. Please activate a license to create board schedules.",
          },
          () => {
            navigate("/admin/activate-license");
          }
        );
        return;
      }
      setShowCreateModal(true);
    } else if (e.action === "edit") {
      navigate(`/admin/board-schedule/edit/${e.data._id}`);
    } else if (e.action === "view") {
      navigate(`/admin/board-schedule/view/${e.data._id}`);
    } else if (e.action === "delete") {
      confirmDelete(
        {
          title: `Board Schedule: ${e.data.name}`,
        },
        async () => {
          setIsLoading(true);
          const result = await deleteRequest(
            `${api}/${e.data._id}`,
            access_token
          );
          if (result?.success) {
            swalToast.toastSuccess("Board schedule deleted successfully!", 3000);
            getData();
          } else {
            swalToast.toastError(
              result?.message || "Failed to delete board schedule!",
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
            <Title mode={"list"} title={"Board Schedule List"} />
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
                      {" "}Activate a license to create board schedules.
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
                  show_view: { show: true, link: null },
                  show_edit: { show: true, link: "#" },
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
            maxWidth: "600px",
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
                  <FaCopy />
                </div>
                <div>
                  <h2 style={{
                    margin: 0,
                    color: "#5D4037",
                    fontSize: "24px",
                    fontWeight: "700",
                    fontFamily: "'Times New Roman', serif",
                  }}>
                    Create Board Schedule
                  </h2>
                  <p style={{
                    margin: "4px 0 0",
                    color: "#8D7A6B",
                    fontSize: "14px",
                    fontFamily: "'Times New Roman', serif",
                  }}>
                    Fill in the details to create a new board schedule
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
                  fontFamily: "'Times New Roman', serif",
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
                    fontFamily: "'Times New Roman', serif",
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
                    fontFamily: "'Times New Roman', serif",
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
                  fontFamily: "'Times New Roman', serif",
                }}>
                  Description
                </label>
                <textarea
                  name="description"
                  value={formData.description}
                  onChange={handleCreateChange}
                  placeholder="Enter board description"
                  rows="3"
                  style={{
                    width: "100%",
                    padding: "10px 14px",
                    border: "1px solid #ddd",
                    borderRadius: "6px",
                    fontSize: "15px",
                    fontFamily: "'Times New Roman', serif",
                    resize: "vertical",
                    transition: "border-color 0.3s",
                    outline: "none",
                  }}
                  onFocus={(e) => e.target.style.borderColor = "#E85D04"}
                  onBlur={(e) => e.target.style.borderColor = "#ddd"}
                />
              </div>

              {/* Expired Date */}
              <div style={{ marginBottom: "20px" }}>
                <label style={{
                  display: "block",
                  marginBottom: "6px",
                  color: "#5D4037",
                  fontSize: "14px",
                  fontWeight: "600",
                  fontFamily: "'Times New Roman', serif",
                }}>
                  Expired Date <span style={{ color: "#e74c3c" }}>*</span>
                </label>
                <input
                  type="datetime-local"
                  name="expired_date"
                  value={formData.expired_date}
                  onChange={handleCreateChange}
                  style={{
                    width: "100%",
                    padding: "10px 14px",
                    border: `1px solid ${formErrors.expired_date ? "#e74c3c" : "#ddd"}`,
                    borderRadius: "6px",
                    fontSize: "15px",
                    fontFamily: "'Times New Roman', serif",
                    transition: "border-color 0.3s",
                    outline: "none",
                  }}
                  onFocus={(e) => {
                    if (!formErrors.expired_date) {
                      e.target.style.borderColor = "#E85D04";
                    }
                  }}
                  onBlur={(e) => {
                    if (!formErrors.expired_date) {
                      e.target.style.borderColor = "#ddd";
                    }
                  }}
                />
                {formErrors.expired_date && (
                  <p style={{
                    margin: "4px 0 0",
                    color: "#e74c3c",
                    fontSize: "13px",
                    fontFamily: "'Times New Roman', serif",
                  }}>
                    {formErrors.expired_date}
                  </p>
                )}
              </div>

              {/* Note */}
              <div style={{ marginBottom: "20px" }}>
                <label style={{
                  display: "block",
                  marginBottom: "6px",
                  color: "#5D4037",
                  fontSize: "14px",
                  fontWeight: "600",
                  fontFamily: "'Times New Roman', serif",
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
                    fontFamily: "'Times New Roman', serif",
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
                  fontFamily: "'Times New Roman', serif",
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
                  fontFamily: "'Times New Roman', serif",
                }}>
                  Enable this board schedule to be publicly accessible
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
                    fontFamily: "'Times New Roman', serif",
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
                    fontFamily: "'Times New Roman', serif",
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
                  {isCreating ? "Creating..." : "Create Board"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default BoardScheduleIndex;