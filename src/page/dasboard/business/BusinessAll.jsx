// src/page/business/BusinessAll.jsx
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
import { confirmDelete, confirmAction } from "../../../component/SwalToast/SwalAlert.js";

// Icons
import { FaKey, FaCheckCircle, FaTimesCircle, FaExclamationTriangle } from "react-icons/fa";

function BusinessAll({ auth }) {
  //===============================================
  // Declaration
  const routeScript = new RouteScript();
  const navigate = useNavigate();
  const swalToast = new SwalToast();

  // Backend
  const api = `${process.env.REACT_APP_API_HOST}/api/admin/business`;
  const apiUser = `${process.env.REACT_APP_API_HOST}/api/admin/users`;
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

  // Reset Password state
  const [resettingPassword, setResettingPassword] = useState(false);

  const [columns, setColumns] = useState([
    {
      defualt: true,
      omit: false,
      name: "Business",
      selector: (row) => {
        return (
          <div style={{ display: "flex", alignItems: "center", gap: "12px" }}>
            {row.logo ? (
              <img 
                src={row.logo} 
                alt={row.name} 
                style={{ 
                  width: "40px", 
                  height: "40px", 
                  borderRadius: "8px", 
                  objectFit: "cover",
                  border: "1px solid #f0ece8",
                }} 
              />
            ) : (
              <div style={{ 
                width: "40px", 
                height: "40px", 
                borderRadius: "8px", 
                background: "#f0ece8",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: "18px",
                fontWeight: "bold",
                color: "#8D7A6B",
              }}>
                {row.name?.charAt(0).toUpperCase()}
              </div>
            )}
            <div>
              <div style={{ fontWeight: "600", color: "#5D4037" }}>{row.name}</div>
              <div style={{ fontSize: "12px", color: "#8D7A6B" }}>{row.slug}</div>
            </div>
          </div>
        );
      },
      sortable: true,
      width: "250px",
    },
    {
      defualt: false,
      omit: false,
      name: "Owner",
      selector: (row) => {
        if (!row.user_id) return "N/A";
        return `${row.user_id.firstname || ""} ${row.user_id.lastname || ""}`.trim() || "N/A";
      },
      sortable: true,
    },
    {
      defualt: false,
      omit: false,
      name: "Contact",
      selector: (row) => row.contact || "N/A",
      sortable: true,
      width: "150px",
    },
    {
      defualt: false,
      omit: false,
      name: "License",
      selector: (row) => {
        const hasLicense = row.license_key_latest && row.license_key_expired_date;
        
        if (!hasLicense) {
          return (
            <span style={{
              padding: "4px 12px",
              borderRadius: "20px",
              fontSize: "12px",
              fontWeight: "600",
              background: "#fff3e0",
              color: "#FF9800",
              display: "flex",
              alignItems: "center",
              gap: "6px",
              width: "fit-content",
            }}>
              <FaExclamationTriangle size={12} />
              Trial
            </span>
          );
        }

        const now = new Date();
        const expireDate = new Date(row.license_key_expired_date);
        const isExpired = expireDate <= now;
        const daysRemaining = Math.ceil((expireDate - now) / (1000 * 60 * 60 * 24));

        if (isExpired) {
          return (
            <span style={{
              padding: "4px 12px",
              borderRadius: "20px",
              fontSize: "12px",
              fontWeight: "600",
              background: "#fce4ec",
              color: "#e74c3c",
              display: "flex",
              alignItems: "center",
              gap: "6px",
              width: "fit-content",
            }}>
              <FaTimesCircle size={12} />
              Expired
            </span>
          );
        }

        return (
          <span style={{
            padding: "4px 12px",
            borderRadius: "20px",
            fontSize: "12px",
            fontWeight: "600",
            background: "#e8f5e9",
            color: "#4CAF50",
            display: "flex",
            alignItems: "center",
            gap: "6px",
            width: "fit-content",
          }}>
            <FaCheckCircle size={12} />
            {daysRemaining} days left
          </span>
        );
      },
      sortable: true,
      width: "150px",
    },
    {
      defualt: false,
      omit: false,
      name: "Action",
      selector: (row) => {
        if (!row.user_id) return null;
        
        return (
          <button
            onClick={(e) => {
              e.stopPropagation();
              handleResetPassword(row);
            }}
            style={{
              background: "transparent",
              border: "none",
              cursor: "pointer",
              color: "#9C27B0",
              padding: "6px 12px",
              borderRadius: "4px",
              display: "flex",
              alignItems: "center",
              gap: "6px",
              fontSize: "12px",
              fontWeight: "600",
              transition: "all 0.3s ease",
              fontFamily: "'Inter', sans-serif",
            }}
            onMouseEnter={(e) => {
              e.target.style.backgroundColor = "rgba(156, 39, 176, 0.1)";
              e.target.style.color = "#7B1FA2";
            }}
            onMouseLeave={(e) => {
              e.target.style.backgroundColor = "transparent";
              e.target.style.color = "#9C27B0";
            }}
            title="Reset password for this user"
          >
            <FaKey size={14} />
            Reset Password
          </button>
        );
      },
      sortable: false,
      width: "150px",
    },
    {
      defualt: false,
      omit: true,
      name: "License Key",
      selector: (row) => row.license_key_latest || "N/A",
      sortable: true,
    },
    {
      defualt: false,
      omit: true,
      name: "Address",
      selector: (row) => row.address || "N/A",
      sortable: true,
    },
    {
      defualt: false,
      omit: true,
      name: "Website",
      selector: (row) => row.website || "N/A",
      sortable: true,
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
        q_key: JSON.stringify(["name", "slug", "contact"]),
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
      console.error("Error loading businesses:", error);
      setErrorGetData({
        status: true,
        message: "Failed to load data!",
      });
    } finally {
      setIsLoading(false);
    }
  }

  //===============================================
  // Reset Password
  //===============================================
  const handleResetPassword = (row) => {
    const userName = row.user_id ? `${row.user_id.firstname || ""} ${row.user_id.lastname || ""}`.trim() : "User";
    
    confirmAction(
      {
        title: "Reset Password",
        text: `Are you sure you want to reset password for ${row.name} (${userName})?`,
      },
      async () => {
        setResettingPassword(true);
        try {
          // ✅ Use the correct API endpoint
          const result = await postRequest(
            `${apiUser}/reset-password/${row.user_id?._id}`,
            {},
            access_token
          );
          
          if (result?.success) {
            swalToast.toastSuccess(`Password reset for ${userName} successfully!`, 3000);
          } else {
            swalToast.toastError(
              result?.message || "Failed to reset password!",
              3000
            );
          }
        } catch (error) {
          console.error("Error resetting password:", error);
          swalToast.toastError(
            error?.response?.data?.message || "Failed to reset password!",
            3000
          );
        } finally {
          setResettingPassword(false);
        }
      }
    );
  };

  //===============================================
  // Action
  function actionButtonDataTable(e) {
    if (e.action === "create") {
      navigate("/admin/business/create");
    } else if (e.action === "edit") {
      navigate(`/admin/business/edit/${e.data._id}`);
    } else if (e.action === "view") {
      navigate(`/admin/business/view/${e.data._id}`);
    } else if (e.action === "delete") {
      confirmDelete(
        {
          title: `Business: ${e.data.name}`,
        },
        async () => {
          setIsLoading(true);
          const result = await deleteRequest(
            `${api}/${e.data._id}`,
            access_token
          );
          if (result?.success) {
            swalToast.toastSuccess("Business deleted successfully!", 3000);
            getData();
          } else {
            swalToast.toastError(
              result?.message || "Failed to delete business!",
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
            <Title mode={"list"} title={"All Businesses"} />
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
                show_loading: isLoading || resettingPassword,
                header: {
                  show_create: true,
                  title: "Businesses",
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
    </div>
  );
}

export default BusinessAll;