import Swal from "sweetalert2";

// Custom styles for SweetAlert2
const swalStyles = `
  .swal2-popup {
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif !important;
    max-width: 500px !important;
    width: 90% !important;
  }
  .swal2-title {
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif !important;
    font-size: 1.5rem !important;
  }
  .swal2-html-container {
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif !important;
    font-size: 1rem !important;
    padding: 0 !important;
    width: 100% !important;
  }
  .swal2-confirm {
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif !important;
  }
  .swal2-cancel {
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif !important;
  }
  .swal2-actions {
    gap: 10px !important;
  }
  #swal-form {
    width: 100% !important;
    max-width: 100% !important;
    box-sizing: border-box !important;
  }
  #swal-form div {
    width: 100% !important;
    max-width: 100% !important;
    box-sizing: border-box !important;
  }
  #swal-form input,
  #swal-form textarea,
  #swal-form select {
    width: 100% !important;
    max-width: 100% !important;
    min-width: 100% !important;
    box-sizing: border-box !important;
    padding: 10px !important;
    border: 1px solid #ddd !important;
    border-radius: 4px !important;
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif !important;
    font-size: 1rem !important;
    margin: 0 !important;
    display: block !important;
  }
  #swal-form label {
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif !important;
    font-size: 0.95rem !important;
    display: block !important;
    margin-bottom: 5px !important;
    font-weight: 500 !important;
    text-align: left !important;
  }
  .swal2-validation-message {
    font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif !important;
  }
  /* Override SweetAlert2's default input styles */
  .swal2-input {
    width: 100% !important;
    max-width: 100% !important;
    min-width: 100% !important;
    box-sizing: border-box !important;
    margin: 0 !important;
    padding: 10px !important;
  }
  .swal2-popup .swal2-content {
    padding: 0 !important;
  }
`;

// Inject styles
const styleSheet = document.createElement("style");
styleSheet.innerText = swalStyles;
document.head.appendChild(styleSheet);

/**
 * Confirm deletion using SweetAlert2
 * @param {Object} options - Options object
 * @param {string} options.title - The item name to display in the confirmation message
 * @param {Function} onConfirm - Callback function to execute on confirmation
 */
export const confirmDelete = async ({ title }, onConfirm) => {
  const result = await Swal.fire({
    title: "Are you sure you want to delete?",
    html: `${title}<br/> This action cannot be undone!`,
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#3085d6",
    cancelButtonColor: "#d33",
    confirmButtonText: "Delete",
    cancelButtonText: "Cancel",
    reverseButtons: true,
    customClass: {
      popup: 'swal2-popup',
      title: 'swal2-title',
      htmlContainer: 'swal2-html-container',
      confirmButton: 'swal2-confirm',
      cancelButton: 'swal2-cancel',
    },
  });

  if (result.isConfirmed) {
    onConfirm();
  }
};

/**
 * Confirm create/edit using SweetAlert2 with dynamic fields
 * @param {Object} options - Options object
 * @param {string} options.title - The title of the modal
 * @param {Array} options.fields - Array of field objects { key, label, type, required, defaultValue }
 * @param {Function} onConfirm - Callback function to execute on confirmation with form data
 */
export const confirmCreate = async ({ title, fields }, onConfirm) => {
  // Build HTML form
  let html = '<form id="swal-form" style="text-align: left; width: 100%; max-width: 100%; box-sizing: border-box; padding: 0 20px;">';
  
  fields.forEach((field) => {
    const required = field.required ? 'required' : '';
    const defaultValue = field.defaultValue || '';
    
    if (field.type === 'textarea') {
      html += `
        <div style="margin-bottom: 15px; width: 100%; box-sizing: border-box;">
          <label style="display: block; margin-bottom: 5px; font-weight: 500; font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; text-align: left;">${field.label} ${field.required ? '<span style="color: red;">*</span>' : ''}</label>
          <textarea 
            id="swal-${field.key}" 
            class="swal2-input" 
            placeholder="${field.label}" 
            ${required}
            style="width: 100%; min-height: 80px; padding: 10px; border: 1px solid #ddd; border-radius: 4px; font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; box-sizing: border-box; font-size: 1rem; resize: vertical; display: block;"
          >${defaultValue}</textarea>
        </div>
      `;
    } else if (field.type === 'select') {
      let optionsHtml = '';
      field.options?.forEach((option) => {
        const selected = option.value === defaultValue ? 'selected' : '';
        optionsHtml += `<option value="${option.value}" ${selected}>${option.label}</option>`;
      });
      
      html += `
        <div style="margin-bottom: 15px; width: 100%; box-sizing: border-box;">
          <label style="display: block; margin-bottom: 5px; font-weight: 500; font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; text-align: left;">${field.label} ${field.required ? '<span style="color: red;">*</span>' : ''}</label>
          <select 
            id="swal-${field.key}" 
            class="swal2-input" 
            ${required}
            style="width: 100%; padding: 10px; border: 1px solid #ddd; border-radius: 4px; font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; box-sizing: border-box; font-size: 1rem; display: block;"
          >
            ${optionsHtml}
          </select>
        </div>
      `;
    } else {
      // Default: text input
      html += `
        <div style="margin-bottom: 15px; width: 100%; box-sizing: border-box;">
          <label style="display: block; margin-bottom: 5px; font-weight: 500; font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; text-align: left;">${field.label} ${field.required ? '<span style="color: red;">*</span>' : ''}</label>
          <input 
            id="swal-${field.key}" 
            class="swal2-input" 
            placeholder="${field.label}" 
            value="${defaultValue}" 
            type="${field.type || 'text'}" 
            ${required}
            style="width: 100%; padding: 10px; border: 1px solid #ddd; border-radius: 4px; font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; box-sizing: border-box; font-size: 1rem; display: block;"
          />
        </div>
      `;
    }
  });
  
  html += '</form>';

  const result = await Swal.fire({
    title: title,
    html: html,
    icon: "info",
    showCancelButton: true,
    confirmButtonColor: "#3085d6",
    cancelButtonColor: "#d33",
    confirmButtonText: "Save",
    cancelButtonText: "Cancel",
    reverseButtons: true,
    width: 500,
    backdrop: true,
    allowOutsideClick: false,
    allowEscapeKey: true,
    padding: '1.5rem 0.5rem',
    customClass: {
      popup: 'swal2-popup',
      title: 'swal2-title',
      htmlContainer: 'swal2-html-container',
      confirmButton: 'swal2-confirm',
      cancelButton: 'swal2-cancel',
    },
    preConfirm: () => {
      const formData = {};
      let isValid = true;
      let errorMessage = '';

      fields.forEach((field) => {
        const element = document.getElementById(`swal-${field.key}`);
        if (element) {
          const value = element.value.trim();
          
          // Check required fields
          if (field.required && !value) {
            isValid = false;
            errorMessage = `Please fill in ${field.label}`;
            element.style.borderColor = 'red';
          } else {
            element.style.borderColor = '#ddd';
            formData[field.key] = value;
          }
        }
      });

      if (!isValid) {
        Swal.showValidationMessage(errorMessage);
        return false;
      }

      return formData;
    },
  });

  if (result.isConfirmed && result.value) {
    onConfirm(result.value);
  }
};

/**
 * Simple confirm dialog
 * @param {Object} options - Options object
 * @param {string} options.title - The title of the modal
 * @param {string} options.text - The text to display
 * @param {Function} onConfirm - Callback function to execute on confirmation
 */
export const confirmAction = async ({ title, text }, onConfirm) => {
  const result = await Swal.fire({
    title: title,
    text: text,
    icon: "question",
    showCancelButton: true,
    confirmButtonColor: "#3085d6",
    cancelButtonColor: "#d33",
    confirmButtonText: "Confirm",
    cancelButtonText: "Cancel",
    reverseButtons: true,
    customClass: {
      popup: 'swal2-popup',
      title: 'swal2-title',
      htmlContainer: 'swal2-html-container',
      confirmButton: 'swal2-confirm',
      cancelButton: 'swal2-cancel',
    },
  });

  if (result.isConfirmed) {
    onConfirm();
  }
};

/**
 * Show success message
 * @param {string} message - The message to display
 */
export const showSuccess = (message) => {
  Swal.fire({
    icon: "success",
    title: "Success!",
    text: message,
    confirmButtonColor: "#3085d6",
    confirmButtonText: "OK",
    customClass: {
      popup: 'swal2-popup',
      title: 'swal2-title',
      htmlContainer: 'swal2-html-container',
      confirmButton: 'swal2-confirm',
    },
  });
};

/**
 * Show error message
 * @param {string} message - The message to display
 */
export const showError = (message) => {
  Swal.fire({
    icon: "error",
    title: "Error!",
    text: message,
    confirmButtonColor: "#d33",
    confirmButtonText: "OK",
    customClass: {
      popup: 'swal2-popup',
      title: 'swal2-title',
      htmlContainer: 'swal2-html-container',
      confirmButton: 'swal2-confirm',
    },
  });
};

/**
 * Show info message
 * @param {string} message - The message to display
 */
export const showInfo = (message) => {
  Swal.fire({
    icon: "info",
    title: "Information",
    text: message,
    confirmButtonColor: "#3085d6",
    confirmButtonText: "OK",
    customClass: {
      popup: 'swal2-popup',
      title: 'swal2-title',
      htmlContainer: 'swal2-html-container',
      confirmButton: 'swal2-confirm',
    },
  });
};