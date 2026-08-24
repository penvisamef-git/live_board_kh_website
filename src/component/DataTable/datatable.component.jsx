import React, { useState } from "react";
import "./font/battambong.css";
import "./font/moul.css";
import "./font/siemreap.css";
import CustomCheckBox from "../CheckBox/CustomCheckBoxForTable.component";
import Version from "../../page/dasboard/version/version.script";
import DataTable from "react-data-table-component";
import "./datatable.style.css";
import "bootstrap/dist/css/bootstrap.min.css";
import { FaEdit } from "react-icons/fa";
import { BiColumns } from "react-icons/bi";
import { GrTrash } from "react-icons/gr";
import { FaFilter } from "react-icons/fa";
import { FaDatabase } from "react-icons/fa6";
import { ClipLoader, RingLoader, SyncLoader, MoonLoader } from "react-spinners";
import { FaEye } from "react-icons/fa";
import { Switch, FormControlLabel } from "@mui/material";
import { IoMdCreate } from "react-icons/io";
import { GrSearchAdvanced } from "react-icons/gr";
import { MdOutlineAdd } from "react-icons/md";
import { motion, AnimatePresence } from "framer-motion";

function DatatableCustom(propReceived) {
  // Declaration
  const version = new Version();
  const [advanceSearchIsOpen, setadvanceSearchIsOpen] = useState(false);
  const [advanceSearchIsShow_Status, setadvanceSearchIsShow_Status] =
    useState(true);
  const [advanceSearchIsShow_Action, setadvanceSearchIsShow_Action] =
    useState(true);
  const advanceSearch = propReceived.advanceSearch;
  const props = propReceived.props;
  const [currentPage, setCurrentPage] = useState(props.pagination.currentPage);
  const [pageSize, setPageSize] = useState(props.pagination.rowsPerPage);

  const handlePageChange = (newPage) => {
    setCurrentPage(newPage);
    propReceived.onChangePage(newPage, pageSize);
    if (typeof propReceived.onChangePageOption === "function") {
      propReceived.onChangePageOption(newPage, pageSize);
    }
  };

  const handlePageSizeChange = (newPageSize) => {
    setPageSize(newPageSize);
    setCurrentPage(1);
    propReceived.onChangePage(1, newPageSize);
  };
  const totalPages = Math.ceil(props.pagination.count / pageSize);

  function paginationCustomNumber() {
    const currentPage = props.pagination.currentPage;
    const pageLimit = 5;
    const pagesToShow = [];

    pagesToShow.push(1);

    for (
      let i = Math.max(currentPage - 2, 2);
      i <= Math.min(currentPage + 2, totalPages - 1);
      i++
    ) {
      pagesToShow.push(i);
    }

    if (!pagesToShow.includes(totalPages) && totalPages > pageLimit) {
      pagesToShow.push(totalPages);
    } else {
      pagesToShow.push(totalPages);
    }

    if (totalPages > pageLimit && !pagesToShow.includes(totalPages)) {
      pagesToShow.push(totalPages);
    }

    if (pagesToShow.length == 2 && pagesToShow[0] == pagesToShow[1]) {
      pagesToShow.length = 0;
      pagesToShow.push(1);
    }

    const paginationButtons = [];
    let lastPage = null;

    pagesToShow.forEach((page, index) => {
      if (lastPage && page - lastPage > 1) {
        paginationButtons.push(
          <div key={`ellipsis-${index}`} style={{ marginTop: "10px" }}>
            <label
              style={{
                marginLeft: "10px",
                marginRight: "10px",
              }}
            >
              ...
            </label>
          </div>,
        );
      }

      paginationButtons.push(
        <button
          key={page}
          onClick={() => handlePageChange(page)}
          type="button"
          className={`btn ${
            currentPage === page ? "btn-success" : "btn-outline-success"
          }`}
          style={{
            backgroundColor: currentPage === page ? "#E85D04" : "transparent",
            borderColor: "#E85D04",
            color: currentPage === page ? "#fff" : "#E85D04",
            fontWeight: currentPage === page ? "600" : "400",
          }}
          onMouseEnter={(e) => {
            if (currentPage !== page) {
              e.target.style.backgroundColor = "#E85D04";
              e.target.style.color = "#fff";
            }
          }}
          onMouseLeave={(e) => {
            if (currentPage !== page) {
              e.target.style.backgroundColor = "transparent";
              e.target.style.color = "#E85D04";
            }
          }}
        >
          {page}
        </button>,
      );
      lastPage = page;
    });

    return <div style={{ display: "flex" }}>{paginationButtons}</div>;
  }

  function columnCheck() {
    const currentPage = props.pagination.currentPage;
    const pageSize = props.pagination.rowsPerPage;
    var col = [];

    if (!props.is_hide_number) {
      col.push({
        width: "120px",
        name: (
          <div style={{ width: "100px", textAlign: "center" }}>
            <label style={{ color: "#5D4037" }}>#</label>
          </div>
        ),
        selector: (row, index) => (
          <div style={{ width: "100px", textAlign: "center" }}>
            <label>{(currentPage - 1) * pageSize + index + 1}</label>
          </div>
        ),
      });
    }

    props.columns.map((row, i) => {
      if (
        row.hidden == undefined ||
        row.hidden == false ||
        row.hidden == null
      ) {
        col.push(row);
      }
    });

    if (props.show_status) {
      if (advanceSearchIsShow_Status) {
        col.push({
          width: "130px",
          name: (
            <div style={{ width: "100%", textAlign: "center" }}>
              <label style={{ color: "#5D4037" }}>Status</label>
            </div>
          ),
          selector: (row) => (
            <div style={{ width: "130px", textAlign: "center" }}>
              <label>
                <FormControlLabel
                  control={
                    <Switch
                      checked={row.status}
                      onChange={(e) => propReceived.onChangeStatus(row, e)}
                      color="success"
                      sx={{
                        "& .MuiSwitch-switchBase.Mui-checked": {
                          color: "#E85D04",
                        },
                        "& .MuiSwitch-switchBase.Mui-checked + .MuiSwitch-track":
                          {
                            backgroundColor: "#E85D04",
                          },
                      }}
                    />
                  }
                  sx={{
                    "& .MuiFormControlLabel-label": {
                      fontFamily: "Siemreap, sans-serif",
                      fontSize: "0.9rem",
                    },
                  }}
                  label={row.status == true ? "Active" : "Inactive"}
                />
              </label>
            </div>
          ),
        });
      }
    }

    var isShowAction = true;
    if (
      props.actionButton.show_view.show == false &&
      props.actionButton.show_edit.show == false &&
      props.actionButton.show_delete.show == false
    ) {
      isShowAction = false;
    }
    if (isShowAction) {
      if (advanceSearchIsShow_Action) {
        var widthChecker = 0;

        if (props.actionButton.show_view.show) {
          widthChecker += 70;
        }
        if (props.actionButton.show_edit.show) {
          widthChecker += 70;
        }
        if (props.actionButton.show_delete.show) {
          widthChecker += 70;
        }
        col.push({
          width: widthChecker + 20 + "px",
          name: (
            <div style={{ width: widthChecker + "px", textAlign: "center" }}>
              <label style={{ color: "#5D4037" }}>Actions</label>
            </div>
          ),
          selector: (row) => (
            <div
              className="data-table-button"
              style={{
                width: widthChecker + "px",
                display: "flex",
                justifyContent: "center",
                gap: "8px",
              }}
            >
              <a
                hidden={!props.actionButton.show_view.show}
                href={props.actionButton.show_view.link}
                onClick={() =>
                  propReceived.onClick({
                    action: "view",
                    data: row,
                  })
                }
                style={{ color: "#E85D04", textDecoration: "none" }}
                onMouseEnter={(e) => {
                  e.target.style.color = "#CC4400";
                }}
                onMouseLeave={(e) => {
                  e.target.style.color = "#E85D04";
                }}
              >
                <label style={{ cursor: "pointer" }}>
                  <FaEye
                    className="icon"
                    style={{ marginRight: "4px", marginTop: "-4px" }}
                  />
                  View
                </label>
              </a>
              <a
                hidden={!props.actionButton.show_edit.show}
                href={props.actionButton.show_edit.link}
                onClick={() =>
                  propReceived.onClick({
                    action: "edit",
                    data: row,
                  })
                }
                style={{ color: "#E85D04", textDecoration: "none" }}
                onMouseEnter={(e) => {
                  e.target.style.color = "#CC4400";
                }}
                onMouseLeave={(e) => {
                  e.target.style.color = "#E85D04";
                }}
              >
                <label style={{ cursor: "pointer" }}>
                  <FaEdit
                    className="icon"
                    style={{ marginRight: "4px", marginTop: "-5px" }}
                  />
                  Edit
                </label>
              </a>
              <a
                hidden={!props.actionButton.show_delete.show}
                href={props.actionButton.show_delete.link}
                onClick={() =>
                  propReceived.onClick({
                    action: "delete",
                    data: row,
                  })
                }
                style={{ color: "#e74c3c", textDecoration: "none" }}
                onMouseEnter={(e) => {
                  e.target.style.color = "#c0392b";
                }}
                onMouseLeave={(e) => {
                  e.target.style.color = "#e74c3c";
                }}
              >
                <label style={{ cursor: "pointer" }}>
                  <GrTrash
                    className="icon"
                    style={{ marginRight: "4px", marginTop: "-7px" }}
                  />
                  Delete
                </label>
              </a>
            </div>
          ),
        });
      }
    }

    return col;
  }

  function loading() {
    return (
      <div style={{ height: "400px", marginTop: "250px" }}>
        <MoonLoader color="#E85D04" loading={true} size={75} />
      </div>
    );
  }

  function noData() {
    return (
      <div
        style={{
          height: "300px",
          marginTop: "130px",
          padding: "20px",
          fontSize: "16px",
          color: "#A1887F",
          fontWeight: "bold",
          textAlign: "center",
        }}
      >
        {props.errorGetData.status == true ? errorGetData() : ""}
        <br />
        📁 No data found!
      </div>
    );
  }

  function errorGetData() {
    return (
      <div style={{ color: "#dc2626" }}>
        <FaDatabase style={{ width: "70px", height: "70px" }} />
        <br />
        <label>Error: {props.errorGetData.message.message}</label>
      </div>
    );
  }

  const customStyles = {
    table: {
      style: {
        border: "solid #E8D5C4",
        borderRadius: "2px",
        overflow: "hidden",
        borderWidth: props.show_loading == true ? "0px" : "0.5px",
      },
    },
    headCells: {
      style: {
        backgroundColor: "#F5EDE8",
        color: "#5D4037",
        fontWeight: "bold",
        fontFamily: "Siemreap",
        padding: "10px",
        fontSize: "0.9rem",
        borderBottom: "2px solid #E8D5C4",
        borderLeft: "0px solid #E8D5C4",
        borderRight: "0.5px solid #E8D5C4",
      },
    },
    cells: {
      style: {
        padding: "8px",
        fontFamily: "Siemreap",
        borderBottom: "0.5px solid #F0E6DF",
        borderLeft: "0.5px solid #F0E6DF",
        borderRight: "0.5px solid #F0E6DF",
        color: "#4A3729",
      },
    },
    rows: {
      style: {
        backgroundColor: "#FFFFFF",
        borderBottom: "0.5px solid #F0E6DF",
        borderLeft: "0.5px solid #F0E6DF",
        borderRight: "0.5px solid #F0E6DF",
        fontSize: "0.9rem",
        "&:nth-child(odd)": {
          backgroundColor: "#FFFFFF",
        },
        "&:nth-child(even)": {
          backgroundColor: "#FAF7F5",
        },
        "&:hover": {
          backgroundColor: "#FFF3ED",
          cursor: "pointer",
        },
      },
    },
  };

  //=================================================
  //View
  return (
    <div className="custom-table" style={{ fontFamily: "Siemreap" }}>
      <div className="container-fluid p-0">
        <div className="row holder-header align-items-center">
          <div className="col-12 col-md-6 d-flex align-items-center justify-content-md-end gap-3 order-1 order-md-2">
            <label className="mb-0 mt-3" style={{ color: "#5D4037" }}>
              Show
            </label>
            <select
              id="pageSizeSelect"
              className="form-select w-auto mt-3"
              disabled={props.header.readonly_select_row}
              onChange={(e) => handlePageSizeChange(parseInt(e.target.value))}
              value={pageSize}
              style={{
                borderColor: "#E8D5C4",
                color: "#5D4037",
              }}
            >
              {[10, 25, 50, 100].map((size) => (
                <option key={size} value={size}>
                  {size}
                </option>
              ))}
            </select>

            <label className="mb-0 mt-3" style={{ color: "#5D4037" }}>
              Rows
            </label>

            {props.header.show_create && (
              <button
                type="button"
                className="btn p-1 mt-3"
                style={{
                  minWidth: "100px",
                  backgroundColor: "#E85D04",
                  color: "#fff",
                  border: "none",
                  fontWeight: "600",
                }}
                onClick={() =>
                  propReceived.onClick({
                    action: "create",
                    data: null,
                  })
                }
                onMouseEnter={(e) => {
                  e.target.style.backgroundColor = "#CC4400";
                }}
                onMouseLeave={(e) => {
                  e.target.style.backgroundColor = "#E85D04";
                }}
              >
                <MdOutlineAdd /> Create
              </button>
            )}
          </div>

          <div
            className="col-12 col-md-6 d-flex align-items-center gap-2 order-2 order-md-1 mb-3 mb-md-0"
            style={{ justifyContent: "space-between" }}
          >
            <div style={{ display: "flex" }}>
              <div
                hidden={props.hide_search}
                className="flex-grow-1"
                style={{
                  maxWidth: "300px",
                  width: "100%",
                  marginRight: "10px",
                }}
              >
                <input
                  type="search"
                  onChange={(e) => propReceived.onSearch(e.target.value)}
                  placeholder="🔍 Search..."
                  style={{
                    borderRadius: "3px",
                    paddingLeft: "10px",
                    border: "1px solid #E8D5C4",
                    outline: "none",
                    transition: "border-color 0.3s ease",
                    height: "36px",
                    fontSize: "14px",
                    color: "#4A3729",
                    backgroundColor: "#FFFFFF",
                  }}
                  onFocus={(e) => {
                    e.target.style.borderColor = "#E85D04";
                    e.target.style.boxShadow =
                      "0 0 0 3px rgba(232, 93, 4, 0.1)";
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = "#E8D5C4";
                    e.target.style.boxShadow = "none";
                  }}
                />
              </div>

              <button
                hidden={props.hide_advance_search}
                type="button"
                className="btn btn-link p-1"
                style={{ color: "#E85D04" }}
                onClick={() => setadvanceSearchIsOpen(!advanceSearchIsOpen)}
                onMouseEnter={(e) => {
                  e.target.style.color = "#CC4400";
                }}
                onMouseLeave={(e) => {
                  e.target.style.color = "#E85D04";
                }}
              >
                <FaFilter size={20} className="mt-2" />
              </button>
            </div>
          </div>
        </div>

        <div
          className="row"
          style={{
            paddingLeft: "10px",
            paddingRight: "10px",
            paddingBottom: "15px",
            display: advanceSearchIsOpen ? "block" : "none",
          }}
        >
          <div className="col-md-12">
            <AnimatePresence>
              {advanceSearchIsOpen && (
                <motion.div
                  className="row"
                  style={{
                    paddingLeft: "3px",
                    paddingRight: "3px",
                    overflow: "hidden",
                  }}
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.3 }}
                >
                  <div
                    className="col-md-12"
                    hidden={!advanceSearchIsOpen}
                    style={{
                      backgroundColor: "#FAF7F5",
                      borderRadius: "3px",
                      padding: "10px",
                      border: "1px solid #E8D5C4",
                    }}
                  >
                    <div hidden={!advanceSearch}>
                      <h5
                        className="battambang-bold pt-2"
                        style={{ color: "#E85D04" }}
                      >
                        <GrSearchAdvanced /> Advanced Search
                      </h5>
                      <hr style={{ borderColor: "#E8D5C4" }} />

                      <div style={{ marginTop: "-10px" }} className="p-0">
                        {propReceived.advanceComponent}
                      </div>
                    </div>

                    <div className="container-fluid p-0">
                      <div className="row">
                        <div className="col-md-12">
                          <h5
                            className="battambang-bold"
                            style={{ color: "#E85D04" }}
                          >
                            <BiColumns style={{ marginRight: "5px" }} />
                            Show Columns
                          </h5>
                        </div>
                      </div>

                      <div className="row">
                        <div className="col-md-12 d-flex flex-wrap">
                          {props.columns.map((row, i) => (
                            <div
                              hidden={row.advance_hidden == true ? true : false}
                              key={row.name + i}
                              className="me-2 mt-2"
                              style={{ minWidth: "200px" }}
                            >
                              <CustomCheckBox
                                onChange={(e) =>
                                  propReceived.advanceSearchChange("column", e)
                                }
                                blockChange={row.defualt}
                                check={!row.omit}
                                id={row.name}
                                title={
                                  row.defualt === true ? (
                                    <>
                                      {row.name}
                                      <span
                                        style={{
                                          color: "#A1887F",
                                          marginLeft: "5px",
                                        }}
                                      >
                                        (Required)
                                      </span>
                                    </>
                                  ) : (
                                    row.name
                                  )
                                }
                                mode="create"
                              />
                            </div>
                          ))}

                          {props.show_status && (
                            <div
                              className="me-2 mt-2"
                              style={{ minWidth: "200px" }}
                            >
                              <CustomCheckBox
                                onChange={(e) => {
                                  if (e.id === "status") {
                                    setadvanceSearchIsShow_Status(
                                      !advanceSearchIsShow_Status,
                                    );
                                  }
                                }}
                                blockChange={false}
                                check={advanceSearchIsShow_Status}
                                id="status"
                                title="Status"
                                mode="create"
                              />
                            </div>
                          )}

                          <div
                            className="me-2 mt-2"
                            style={{ minWidth: "200px" }}
                          >
                            <CustomCheckBox
                              onChange={(e) => {
                                if (e.id === "action") {
                                  setadvanceSearchIsShow_Action(
                                    !advanceSearchIsShow_Action,
                                  );
                                }
                              }}
                              blockChange={false}
                              check={advanceSearchIsShow_Action}
                              id="action"
                              title="Actions"
                              mode="create"
                            />
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        <div className="row">
          <div className="col-md-12">
            <DataTable
              columns={columnCheck()}
              data={props.data}
              progressPending={props.show_loading}
              progressComponent={loading()}
              noDataComponent={noData()}
              customStyles={customStyles}
              fixedHeader
            />
          </div>
        </div>




        

     <div
  hidden={props.data.length > 0 ? false : true}
  className="row table-data-pagination-holder"
>
  <div className="col-md-6 d-flex align-items-center">
    <div style={{ paddingTop: "8px" }}>
      <label className="result" style={{ color: "#5D4037", fontSize: "14px" }}>
        Showing page {props.pagination.currentPage} of {totalPages} | 
        Total {props.pagination.count} records
      </label>
    </div>
  </div>

  <div className="col-md-6 d-flex align-items-center justify-content-end">
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "flex-end",
        gap: "4px",
        flexWrap: "wrap",
      }}
    >
      <button
        onClick={() => handlePageChange(1)}
        disabled={props.pagination.currentPage === 1}
        type="button"
        className="btn btn-light"
        hidden
      >
        First
      </button>
      
      <button
        onClick={() => handlePageChange(currentPage - 1)}
        disabled={props.pagination.currentPage === 1}
        type="button"
        className={
          props.pagination.currentPage === 1
            ? "btn btn-success"
            : "btn btn-outline-success"
        }
        style={{
          borderRadius: "5px",
          borderColor: "#E85D04",
          color: props.pagination.currentPage === 1 ? "#fff" : "#E85D04",
          backgroundColor:
            props.pagination.currentPage === 1 ? "#E85D04" : "transparent",
          padding: "4px 12px",
          fontSize: "13px",
          fontWeight: "500",
          minWidth: "auto",
          whiteSpace: "nowrap",
          cursor: props.pagination.currentPage === 1 ? "not-allowed" : "pointer",
          opacity: props.pagination.currentPage === 1 ? "0.5" : "1",
        }}
        onMouseEnter={(e) => {
          if (props.pagination.currentPage !== 1) {
            e.target.style.backgroundColor = "#E85D04";
            e.target.style.color = "#fff";
          }
        }}
        onMouseLeave={(e) => {
          if (props.pagination.currentPage !== 1) {
            e.target.style.backgroundColor = "transparent";
            e.target.style.color = "#E85D04";
          }
        }}
      >
        ◀ Prev
      </button>

      <div style={{ display: "flex", gap: "4px", alignItems: "center" }}>
        {paginationCustomNumber()}
      </div>

      <button
        onClick={() => handlePageChange(currentPage + 1)}
        disabled={props.pagination.currentPage === totalPages}
        type="button"
        className={
          props.pagination.currentPage === totalPages
            ? "btn btn-success"
            : "btn btn-outline-success"
        }
        style={{
          borderRadius: "5px",
          borderColor: "#E85D04",
          color: props.pagination.currentPage === totalPages ? "#fff" : "#E85D04",
          backgroundColor:
            props.pagination.currentPage === totalPages ? "#E85D04" : "transparent",
          padding: "4px 12px",
          fontSize: "13px",
          fontWeight: "500",
          minWidth: "auto",
          whiteSpace: "nowrap",
          cursor: props.pagination.currentPage === totalPages ? "not-allowed" : "pointer",
          opacity: props.pagination.currentPage === totalPages ? "0.5" : "1",
        }}
        onMouseEnter={(e) => {
          if (props.pagination.currentPage !== totalPages) {
            e.target.style.backgroundColor = "#E85D04";
            e.target.style.color = "#fff";
          }
        }}
        onMouseLeave={(e) => {
          if (props.pagination.currentPage !== totalPages) {
            e.target.style.backgroundColor = "transparent";
            e.target.style.color = "#E85D04";
          }
        }}
      >
        Next ▶
      </button>

      <button
        onClick={() => handlePageChange(totalPages)}
        disabled={props.pagination.currentPage === totalPages}
        type="button"
        className="btn btn-light"
        hidden
      >
        Last
      </button>
    </div>
  </div>
</div>



      </div>
    </div>
  );
}

export default DatatableCustom;
