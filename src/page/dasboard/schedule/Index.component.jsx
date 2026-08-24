// src/page/schedule/Index.jsx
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
} from "../../../util/request_api";
import SwalToast from "../../../component/SwalToast/SwalToast.js";
import { confirmDelete } from "../../../component/SwalToast/SwalAlert.js";

// Icons
import { FaCopy } from "react-icons/fa";

function ScheduleIndex({ auth }) {
  //===============================================
  // Declaration
  const routeScript = new RouteScript();
  const navigate = useNavigate();
  const swalToast = new SwalToast();

  // Backend
  const api = `${process.env.REACT_APP_API_HOST}/api/admin/schedule`;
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
  const [columns, setColumns] = useState([
    {
      defualt: true,
      omit: false,
      name: "Schedule Name",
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
      name: "Todos",
      selector: (row) => row.todos?.length || 0,
      sortable: true,
    },

    {
      defualt: false,
      omit: true,
      name: "Event Date",
      selector: (row) => {
        if (!row.event_date) return "N/A";
        const date = new Date(row.event_date);
        return date.toLocaleString();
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
      // Fallback for older browsers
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
        setData(result.data?.data);
        setDataCount(result.data?.pagination?.total || 0);
      } else {
        setErrorGetData({
          status: true,
          message: result?.message || "Failed to load data!",
        });
      }
    } catch (error) {
      console.error("Error loading schedules:", error);
      setErrorGetData({
        status: true,
        message: "Failed to load data!",
      });
    } finally {
      setIsLoading(false);
    }
  }

  //===============================================
  // Action
  function actionButtonDataTable(e) {
    if (e.action === "create") {
      navigate("/admin/schedule/create");
    } else if (e.action === "edit") {
      navigate(`/admin/schedule/edit/${e.data._id}`);
    } else if (e.action === "view") {
      navigate(`/admin/schedule/view/${e.data._id}`);
    } else if (e.action === "delete") {
      confirmDelete(
        {
          title: `Schedule: ${e.data.name}`,
        },
        async () => {
          setIsLoading(true);
          const result = await deleteRequest(
            `${api}/${e.data._id}`,
            access_token
          );
          if (result?.success) {
            swalToast.toastSuccess("Schedule deleted successfully!", 3000);
            getData();
          } else {
            swalToast.toastError(
              result?.message || "Failed to delete schedule!",
              3000
            );
            setIsLoading(false);
          }
        }
      );
    }
  }

  async function actionChangeDataTable(row, e) {
    // Update both is_active and status
    setData(
      data.map((item) => {
        if (item._id === row._id) {
          item.is_active = e.target.checked;
          item.status = e.target.checked;
        }
        return item;
      })
    );
    
    // Update both fields in the backend
    await updateRequest(
      `${api}/${row._id}`,
      {
        is_active: e.target.checked,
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
            <Title mode={"list"} title={"Schedule List"} />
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
                  show_edit: { show: true, link: "#" },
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

export default ScheduleIndex;