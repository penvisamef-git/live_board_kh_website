// src/page/schedule/Form.jsx
import React, { useEffect, useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";

// Bootstrap
import "bootstrap/dist/css/bootstrap.min.css";

// React Icons
import { FaCalendar, FaSave, FaPlus, FaTrash } from "react-icons/fa";
import { MdSchedule } from "react-icons/md";

// Custom Components
import CustomInput from "../../../component/Input/CustomInput.component";
import RowBreaker from "../../../component/Boostramp/RowBreaker.component";
import Loading from "../../../component/Loading/Loading.component";
import Title from "../../../component/Title/Title.component";

// Script
import SwalToast from "../../../component/SwalToast/SwalToast.js";
import CustomInputHelper from "../../../component/Input/CustomInputHelper.script";
import {
  postRequest,
  updateRequest,
  getByIdRequest,
} from "../../../util/request_api";

function Form({ mode, auth }) {
  //==================================
  // Declaration
  const { id } = useParams();
  const navigate = useNavigate();
  const swalToast = new SwalToast();
  const customInputHelper = new CustomInputHelper();
  const formRef = useRef();

  const [isLoading, setIsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Get access token and business ID from auth
  const access_token = auth?.getClientLogin()?.data?.access_token;

  const businessId = id || auth?.getClientLogin()?.data?.biz?._id || null;

  // API Endpoints
  const api = `${process.env.REACT_APP_API_HOST}/api/admin/schedule`;

  //==================================
  // Input States
  //==================================

  // Name
  const [inputName, setInputName] = useState({
    title: "Schedule Name",
    id: "name",
    required: true,
    is_correct: true,
    type: "text",
    icon: <MdSchedule />,
    error: "Please enter schedule name!",
    value: "",
  });

  // Description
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


  const formatDateForInput = (date) => {
  if (!date) return "";
  const d = new Date(date);
  if (isNaN(d.getTime())) return "";
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  const hours = String(d.getHours()).padStart(2, '0');
  const minutes = String(d.getMinutes()).padStart(2, '0');
  return `${year}-${month}-${day}T${hours}:${minutes}`;
};


  // Start Show Date
  const [inputStartDate, setInputStartDate] = useState({
    title: "Start Show Date",
    id: "start_show_date",
    required: true,
    is_correct: true,
    type: "datetime-local",
    icon: <FaCalendar />,
    error: "Please select start date!",
    value: formatDateForInput(new Date()),
  });

  // Event Date
  const [inputEventDate, setInputEventDate] = useState({
    title: "Event Date",
    id: "event_date",
    required: true,
    is_correct: true,
    type: "datetime-local",
    icon: <FaCalendar />,
    error: "Please select event date!",
     value: formatDateForInput(new Date()),
  });

  // End Show Date
  const [inputEndDate, setInputEndDate] = useState({
    title: "End Show Date",
    id: "end_show_date",
    required: false,
    is_correct: true,
    type: "datetime-local",
    icon: <FaCalendar />,
    error: "",
    value: formatDateForInput(new Date()),
  });

  // Note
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

  // Display Settings
  const [displaySettings, setDisplaySettings] = useState({
    background_color: "#0a0400",
    text_color: "#E85D04",
    font_size: "16px",
    show_time: true,
    show_date: true,
    show_description: true,
  });

  // Todos
  const [todos, setTodos] = useState([
    { name: "", value: "" }
  ]);

  //==================================
  // Load Schedule Data
  //==================================
  useEffect(() => {
    if (id) {
      loadScheduleData();
    }
  }, [id]);

  async function loadScheduleData() {
    setIsLoading(true);
    try {
      const result = await getByIdRequest(`${api}/${id}`, access_token);
      if (result?.success && result?.data) {
        const data = result.data;

        setInputName((prev) => ({
          ...prev,
          value: data.name || "",
          is_correct: true,
        }));

        setInputDescription((prev) => ({
          ...prev,
          value: data.description || "",
          is_correct: true,
        }));

        // Format dates for datetime-local input
        const formatDateForInput = (date) => {
          if (!date) return "";
          const d = new Date(date);
          return d.toISOString().slice(0, 16);
        };

        setInputStartDate((prev) => ({
          ...prev,
          value: formatDateForInput(data.start_show_date),
          is_correct: true,
        }));

        setInputEventDate((prev) => ({
          ...prev,
          value: formatDateForInput(data.event_date),
          is_correct: true,
        }));

        setInputEndDate((prev) => ({
          ...prev,
          value: formatDateForInput(data.end_show_date),
          is_correct: true,
        }));

        setInputNote((prev) => ({
          ...prev,
          value: data.note || "",
          is_correct: true,
        }));

        if (data.display_settings) {
          setDisplaySettings(data.display_settings);
        }

        if (data.todos && data.todos.length > 0) {
          setTodos(data.todos);
        }
      }
    } catch (error) {
      console.error("Error loading schedule:", error);
      swalToast.toastError("Failed to load schedule data!", 3000);
    } finally {
      setIsLoading(false);
    }
  }

  //==================================
  // Todo Handlers
  //==================================
  const handleAddTodo = () => {
    setTodos([...todos, { name: "", value: "" }]);
  };

  const handleRemoveTodo = (index) => {
    if (todos.length === 1) {
      swalToast.toastWarning("At least one todo item is required!", 3000);
      return;
    }
    const newTodos = todos.filter((_, i) => i !== index);
    setTodos(newTodos);
  };

  const handleTodoChange = (index, field, value) => {
    const newTodos = [...todos];
    newTodos[index][field] = value;
    setTodos(newTodos);
  };

  //==================================
  // Handle Submit
  //==================================
  const handleSubmit = (e) => {
    e.preventDefault();

    // Validate todos
    const emptyTodo = todos.some((todo) => !todo.name.trim());
    if (emptyTodo) {
      swalToast.toastError("All todo items must have a name!", 3000);
      return;
    }

    var data = customInputHelper.formValidation([
      { i: inputName, s: setInputName },
      { i: inputStartDate, s: setInputStartDate },
      { i: inputEventDate, s: setInputEventDate },
    ]);

    if (data.status) {
      if (id) {
        updateSchedule(data);
      } else {
        createSchedule(data);
      }
    }
  };

  //==================================
  // Create Schedule
  //==================================
  async function createSchedule(dataValidation) {
    setIsSubmitting(true);
    setIsLoading(true);

    const preparedData = {
      name: dataValidation.objectData.name,
      description: inputDescription.value || "",
      todos: todos,
      start_show_date: new Date(inputStartDate.value).toISOString(),
      event_date: new Date(inputEventDate.value).toISOString(),
      end_show_date: inputEndDate.value ? new Date(inputEndDate.value).toISOString() : null,
      business_id: businessId, // ✅ Hardcoded business ID
      display_settings: displaySettings,
      note: inputNote.value || "",
      status: true,
    };

    try {
      const result = await postRequest(api, preparedData, access_token);

      if (result?.success) {
        swalToast.toastSuccess("Schedule created successfully!", 2000);
        setTimeout(() => {
          navigate("/admin/schedule");
        }, 1000);
      } else {
        swalToast.toastError(result?.message || "Failed to create schedule!", 3000);
      }
    } catch (error) {
      console.error("Error creating schedule:", error);
      swalToast.toastError("Failed to create schedule!", 3000);
    } finally {
      setIsLoading(false);
      setIsSubmitting(false);
    }
  }

  //==================================
  // Update Schedule
  //==================================
  async function updateSchedule(dataValidation) {
    setIsSubmitting(true);
    setIsLoading(true);

    const preparedData = {
      name: dataValidation.objectData.name,
      description: inputDescription.value || "",
      todos: todos,
      start_show_date: new Date(inputStartDate.value).toISOString(),
      event_date: new Date(inputEventDate.value).toISOString(),
      end_show_date: inputEndDate.value ? new Date(inputEndDate.value).toISOString() : null,
      business_id: businessId, // ✅ Hardcoded business ID
      display_settings: displaySettings,
      note: inputNote.value || "",
      status: true,
    };

    try {
      const result = await updateRequest(`${api}/${id}`, preparedData, access_token);

      if (result?.success) {
        swalToast.toastSuccess("Schedule updated successfully!", 2000);
        setTimeout(() => {
          navigate("/admin/schedule");
        }, 1000);
      } else {
        swalToast.toastError(result?.message || "Failed to update schedule!", 3000);
      }
    } catch (error) {
      console.error("Error updating schedule:", error);
      swalToast.toastError("Failed to update schedule!", 3000);
    } finally {
      setIsLoading(false);
      setIsSubmitting(false);
    }
  }

  //==================================
  // View
  //==================================
  return (
    <form ref={formRef} onSubmit={handleSubmit}>
      <div className="container mt-4 defualt_White_Shadow_Theme">
        <RowBreaker break={2} />

        <div className="row">
          <div className="col-md-12">
            <Title
              mode="custom"
              icons={<MdSchedule />}
              title={id ? "Edit Schedule" : "Create New Schedule"}
            />
          </div>
        </div>

        <RowBreaker />

        {/* Row 1: Name & Description */}
        <div className="row">
          <div className="col-md-12">
            <h5 style={{ color: "#E85D04" }}>Basic Information</h5>
            <hr style={{ borderColor: "#2D1200" }} />
          </div>
        </div>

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
              props={{ input: inputName, mode: mode }}
            />
          </div>
        </div>

        <RowBreaker />

        <div className="row">
          <div className="col-md-12">
            <CustomInput
              event={(action, e) => {
                setInputDescription((prev) => ({
                  ...prev,
                  value: e,
                  is_correct: true,
                }));
              }}
              props={{ input: inputDescription, mode: mode }}
            />
          </div>
        </div>

        <RowBreaker />

        {/* Row 2: Dates */}
        <div className="row">
          <div className="col-md-12">
            <h5 style={{ color: "#E85D04" }}>Schedule Dates</h5>
            <hr style={{ borderColor: "#2D1200" }} />
          </div>
        </div>

        <div className="row">
          <div hidden className="col-md-4">
            <CustomInput
              event={(action, e) => {
                setInputStartDate((prev) => ({
                  ...prev,
                  value: e,
                  is_correct: true,
                }));
              }}
              props={{ input: inputStartDate, mode: mode }}
            />
          </div>
          <div className="col-md-6">
            <CustomInput
              event={(action, e) => {
                setInputEventDate((prev) => ({
                  ...prev,
                  value: e,
                  is_correct: true,
                }));
              }}
              props={{ input: inputEventDate, mode: mode }}
            />
          </div>
          <div hidden className="col-md-4">
            <CustomInput
              event={(action, e) => {
                setInputEndDate((prev) => ({
                  ...prev,
                  value: e,
                  is_correct: true,
                }));
              }}
              props={{ input: inputEndDate, mode: mode }}
            />
          </div>
        </div>

        <RowBreaker />

        {/* Row 3: Todos Table - White Background */}
         <RowBreaker />
        <div className="row">
          <div className="col-md-12">
            <div className="d-flex justify-content-between align-items-center">
              <h5 style={{ color: "#E85D04" }}>Todo List</h5>
            
            </div>
            <hr style={{ borderColor: "#2D1200" }} />
          </div>
        </div>

        <div className="row">
          <div className="col-md-12">
            <div className="table-responsive">
              <table className="table table-bordered" style={{ backgroundColor: "#fff" }}>
                <thead style={{ backgroundColor: "#f8f9fa" }}>
                  <tr>
                    <th style={{ width: "45%" }}>Task Name</th>
                    <th style={{ width: "45%" }}>Value/Status</th>
                    <th style={{ width: "10%" }}>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {todos.map((todo, index) => (
                    <tr key={index}>
                      <td>
                        <input
                          type="text"
                          className="form-control form-control-sm"
                          style={{ borderColor: "#ddd" }}
                          placeholder="Enter task name"
                          value={todo.name}
                          onChange={(e) =>
                            handleTodoChange(index, "name", e.target.value)
                          }
                        />
                      </td>
                      <td>
                        <input
                          type="text"
                          className="form-control form-control-sm"
                          style={{ borderColor: "#ddd" }}
                          placeholder="Enter value/status"
                          value={todo.value}
                          onChange={(e) =>
                            handleTodoChange(index, "value", e.target.value)
                          }
                        />
                      </td>
                      <td className="text-center">
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          onClick={() => handleRemoveTodo(index)}
                          style={{
                            background: "transparent",
                            border: "1px solid #dc3545",
                            color: "#dc3545",
                            borderRadius: "6px",
                            padding: "4px 10px",
                          }}
                        >
                          <FaTrash />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {todos.length === 0 && (
              <div className="text-center text-muted py-3">
                No todos added. Click "Add Todo" to create one.
              </div>
            )}
          </div>
        </div>



           <div className="row">
          <div className="col-md-12">
            <div className="text-end">
             
              <button
                type="button"
                className="btn btn-primary"
                onClick={handleAddTodo}
                style={{
                  background: "linear-gradient(135deg, #CC4400, #E85D04)",
                  border: "none",
                  padding: "8px 20px",
                  borderRadius: "8px",
                  color: "#fff",
                  fontWeight: "600",
                }}
              >
                <FaPlus className="me-2" /> Add Todo
              </button>
            </div>
            <hr style={{ borderColor: "#2D1200" }} />
          </div>
        </div>

        <RowBreaker />

        {/* Row 4: Note */}
        <div className="row">
          <div className="col-md-12">
            <CustomInput
              event={(action, e) => {
                setInputNote((prev) => ({
                  ...prev,
                  value: e,
                  is_correct: true,
                }));
              }}
              props={{ input: inputNote, mode: mode }}
            />
          </div>
        </div>

        <RowBreaker break={2} />

        {/* Row 5: Buttons */}
        <div className="row">
          <div className="col-md-12">
            <div className="d-flex justify-content-end gap-3">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => navigate("/admin/schedule")}
                style={{
                  background: "transparent",
                  border: "2px solid #CC7733",
                  padding: "10px 30px",
                  borderRadius: "8px",
                  color: "#CC7733",
                  fontWeight: "600",
                }}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="btn btn-primary"
                disabled={isSubmitting}
                style={{
                  background: "linear-gradient(135deg, #CC4400, #E85D04)",
                  border: "none",
                  padding: "10px 30px",
                  borderRadius: "8px",
                  color: "#fff",
                  fontWeight: "600",
                }}
              >
                {isSubmitting ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-2"></span>
                    Saving...
                  </>
                ) : (
                  <>
                    <FaSave className="me-2" /> {id ? "Update" : "Create"} Schedule
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        <RowBreaker break={2} />
      </div>

      <Loading is_loading={isLoading} />
    </form>
  );
}

export default Form;