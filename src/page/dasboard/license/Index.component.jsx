// src/page/license-key/Index.jsx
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
} from "../../../util/request_api";
import SwalToast from "../../../component/SwalToast/SwalToast.js";
import { confirmDelete } from "../../../component/SwalToast/SwalAlert.js";

// Icons
import { FaCopy, FaTimes, FaPlus } from "react-icons/fa";

function LicenseKeyIndex({ auth }) {
  //===============================================
  // Declaration
  const routeScript = new RouteScript();
  const navigate = useNavigate();
  const swalToast = new SwalToast();

  // Backend
  const api = `${process.env.REACT_APP_API_HOST}/api/admin/license-key`;
  const access_token = auth?.getClientLogin()?.data?.access_token;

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

  // Create Modal States
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [formData, setFormData] = useState({
    can_use_month: 1,
    note: "",
    status: true,
  });
  const [formErrors, setFormErrors] = useState({});

  const [columns, setColumns] = useState([
    {
      defualt: true,
      omit: false,
      name: "License Key",
      selector: (row) => {
        return (
          <button
            onClick={(e) => {
              e.stopPropagation();
              copyToClipboard(row.license_key);
            }}
            style={{
              background: "transparent",
              border: "none",
              cursor: "pointer",
              color: "#E85D04",
              padding: "4px 12px",
              borderRadius: "4px",
              display: "flex",
              alignItems: "center",
              gap: "6px",
              fontSize: "13px",
              fontWeight: "600",
              transition: "all 0.3s ease",
              fontFamily: "'Inter', sans-serif",
            }}
            onMouseEnter={(e) => {
              e.target.style.backgroundColor = "rgba(232, 93, 4, 0.1)";
              e.target.style.color = "#CC4400";
            }}
            onMouseLeave={(e) => {
              e.target.style.backgroundColor = "transparent";
              e.target.style.color = "#E85D04";
            }}
            title="Copy license key"
          >
            <FaCopy size={14} />
            Copy Key
          </button>
        );
      },
      sortable: false,
      width: "120px",
    },
    {
      defualt: false,
      omit: false,
      name: "Business",
      selector: (row) => {
        if (row.business_id) {
          return row.business_id.name || "N/A";
        }
        return "Unassigned";
      },
      sortable: true,
    },
    {
      defualt: false,
      omit: false,
      name: "Can Use Month",
      selector: (row) => `${row.can_use_month} month${row.can_use_month > 1 ? 's' : ''}`,
      sortable: true,
      width: "140px",
    },
    {
      defualt: false,
      omit: false,
      name: "Expire Date",
      selector: (row) => {
        if (!row.expire_date) return "N/A";
        const date = new Date(row.expire_date);
        return date.toLocaleString();
      },
      sortable: true,
    },
    {
      defualt: false,
      omit: false,
      name: "Status",
      selector: (row) => {
        const now = new Date();
        const isExpired = row.expire_date ? new Date(row.expire_date) <= now : false;
        const isActive = row.status && !isExpired;
        return (
          <span style={{
            padding: "4px 12px",
            borderRadius: "20px",
            fontSize: "12px",
            fontWeight: "600",
            background: isActive ? "#4CAF5015" : (isExpired ? "#e74c3c15" : "#FF980015"),
            color: isActive ? "#4CAF50" : (isExpired ? "#e74c3c" : "#FF9800"),
          }}>
            {isActive ? "Active" : (isExpired ? "Expired" : "Inactive")}
          </span>
        );
      },
      sortable: true,
      width: "120px",
    },
    {
      defualt: false,
      omit: true,
      name: "Note",
      selector: (row) => row.note || "N/A",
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
  ]);

  //===============================================
  // Copy to Clipboard Function
  //===============================================
  const copyToClipboard = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      swalToast.toastSuccess("License key copied to clipboard!", 2000);
    } catch (err) {
      const textArea = document.createElement("textarea");
      textArea.value = text;
      document.body.appendChild(textArea);
      textArea.select();
      try {
        document.execCommand("copy");
        swalToast.toastSuccess("License key copied to clipboard!", 2000);
      } catch (e) {
        swalToast.toastError("Failed to copy!", 3000);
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
        q_key: JSON.stringify(["license_key", "note"]),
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
      console.error("Error loading license keys:", error);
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
    if (!formData.can_use_month) {
      errors.can_use_month = "Can use month is required!";
    }
    // Validate can_use_month is one of allowed values
    const validMonths = [1, 3, 6, 12, 24, 60];
    if (formData.can_use_month && !validMonths.includes(Number(formData.can_use_month))) {
      errors.can_use_month = "Allowed values: 1, 3, 6, 12, 24, 60";
    }
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleCreateSubmit = async (e) => {
    e.preventDefault();

    if (!validateCreateForm()) {
      return;
    }

    setIsCreating(true);
    try {
      const submitData = {
        can_use_month: Number(formData.can_use_month),
        note: formData.note || "",
        status: formData.status,
      };

      const result = await postRequest(api, submitData, access_token);

      if (result?.success) {
        swalToast.toastSuccess("License key created successfully!", 3000);
        setShowCreateModal(false);
        setFormData({
          can_use_month: 1,
          note: "",
          status: true,
        });
        getData();
      } else {
        swalToast.toastError(
          result?.message || "Failed to create license!",
          3000
        );
      }
    } catch (error) {
      console.error("Error creating license:", error);
      swalToast.toastError("Failed to create license!", 3000);
    } finally {
      setIsCreating(false);
    }
  };

  //===============================================
  // Action
  function actionButtonDataTable(e) {
    if (e.action === "create") {
      setShowCreateModal(true);
    } else if (e.action === "delete") {
      confirmDelete(
        {
          title: `License: ${e.data.license_key}`,
        },
        async () => {
          setIsLoading(true);
          const result = await deleteRequest(
            `${api}/${e.data._id}`,
            access_token
          );
          if (result?.success) {
            swalToast.toastSuccess("License deleted successfully!", 3000);
            getData();
          } else {
            swalToast.toastError(
              result?.message || "Failed to delete license!",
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
            <Title mode={"list"} title={"License Keys"} />
          </div>
        </div>
        <div className="row">
          <div className="col-md-12">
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
            maxWidth: "500px",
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
                    Create License Key
                  </h2>
                  <p style={{
                    margin: "4px 0 0",
                    color: "#8D7A6B",
                    fontSize: "14px",
                    fontFamily: "'Inter', sans-serif",
                  }}>
                    Select the duration for the license key
                  </p>
                </div>
              </div>
            </div>

            {/* Form */}
            <form onSubmit={handleCreateSubmit} style={{ padding: "30px" }}>
              {/* Can Use Month */}
              <div style={{ marginBottom: "20px" }}>
                <label style={{
                  display: "block",
                  marginBottom: "6px",
                  color: "#5D4037",
                  fontSize: "14px",
                  fontWeight: "600",
                  fontFamily: "'Inter', sans-serif",
                }}>
                  Duration <span style={{ color: "#e74c3c" }}>*</span>
                </label>
                <select
                  name="can_use_month"
                  value={formData.can_use_month}
                  onChange={handleCreateChange}
                  style={{
                    width: "100%",
                    padding: "10px 14px",
                    border: `1px solid ${formErrors.can_use_month ? "#e74c3c" : "#ddd"}`,
                    borderRadius: "6px",
                    fontSize: "15px",
                    fontFamily: "'Inter', sans-serif",
                    transition: "border-color 0.3s",
                    outline: "none",
                    backgroundColor: "#fff",
                  }}
                  onFocus={(e) => {
                    if (!formErrors.can_use_month) {
                      e.target.style.borderColor = "#E85D04";
                    }
                  }}
                  onBlur={(e) => {
                    if (!formErrors.can_use_month) {
                      e.target.style.borderColor = "#ddd";
                    }
                  }}
                >
                  <option value={1}>1 Month</option>
                  <option value={3}>3 Months</option>
                  <option value={6}>6 Months</option>
                  <option value={12}>12 Months</option>
                  <option value={24}>24 Months</option>
                  <option value={60}>60 Months</option>
                </select>
                {formErrors.can_use_month && (
                  <p style={{
                    margin: "4px 0 0",
                    color: "#e74c3c",
                    fontSize: "13px",
                    fontFamily: "'Inter', sans-serif",
                  }}>
                    {formErrors.can_use_month}
                  </p>
                )}
                <p style={{
                  margin: "4px 0 0",
                  color: "#8D7A6B",
                  fontSize: "13px",
                  fontFamily: "'Inter', sans-serif",
                }}>
                  The license will expire after the selected duration
                </p>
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
                  Note (Optional)
                </label>
                <input
                  type="text"
                  name="note"
                  value={formData.note}
                  onChange={handleCreateChange}
                  placeholder="Add a note for this license"
                  style={{
                    width: "100%",
                    padding: "10px 14px",
                    border: "1px solid #ddd",
                    borderRadius: "6px",
                    fontSize: "15px",
                    fontFamily: "'Inter', sans-serif",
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
                  Enable this license to be active immediately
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
                  {isCreating ? "Creating..." : "Create License"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default LicenseKeyIndex;