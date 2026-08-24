import { TextField, InputAdornment, IconButton } from "@mui/material";
import "../../util/color";
import ColorHelper from "../../util/color";

export class CustomInputScript {
  //**************** Declaration *****************/
  styleCorrect = {
    "& .MuiOutlinedInput-root": {
      "& fieldset": {
        borderColor: "#CC7733", // Dark orange default
      },
      "&:hover fieldset": {
        borderColor: "#E85D04", // Brighter orange on hover
      },
      "&.Mui-focused fieldset": {
        borderColor: "#CC4400", // Dark orange when focused
        borderWidth: "2px",
      },
    },
    "& .MuiInputLabel-root": {
      color: "#CC7733", // Dark orange label
    },
    "& .MuiInputLabel-root:hover": {
      color: "#E85D04", // Brighter orange on hover
    },
    "& .MuiInputLabel-root.Mui-focused": {
      color: "#CC4400", // Dark orange when focused
    },
    "& .MuiInputLabel-root.Mui-shrink": {
      color: "#CC4400", // Dark orange when shrunk
    },
    fontFamily: "'Siemreap', sans-serif",
  };

  styleWrong = {
    "& .MuiOutlinedInput-root": {
      "& fieldset": {
        borderColor: "#dc2626", // Red for error
      },
      "&:hover fieldset": {
        borderColor: "#dc2626", // Red on hover when error
      },
      "&.Mui-focused fieldset": {
        borderColor: "#dc2626", // Red when focused with error
        borderWidth: "2px",
      },
    },
    "& .MuiInputLabel-root": {
      color: "#dc2626", // Red label for error
    },
    "& .MuiInputLabel-root.Mui-focused": {
      color: "#dc2626", // Red when focused with error
    },
    "& .MuiInputLabel-root.Mui-shrink": {
      color: "#dc2626", // Red when shrunk with error
    },
    fontFamily: "'Siemreap', sans-serif",
  };

  constructor(
    propValue,
    showIconLeft,
    setValue,
    setshowIconLeft,
    setShowPassword,
    typeInput,
    showPassword,
    settypeInput,
  ) {
    this.propValue = propValue;
    this.showIconLeft = showIconLeft;
    this.setValue = setValue;
    this.setshowIconLeft = setshowIconLeft;
    this.setShowPassword = setShowPassword;
    this.typeInput = typeInput;
    this.showPassword = showPassword;
    this.settypeInput = settypeInput;
  }

  //**************** Function *****************/
  addIconLeft() {
    if (this.propValue.input.icon) {
      if (this.showIconLeft) {
        return (
          <InputAdornment position="start">
            <span style={{ color: "#CC4400" }}> {/* Dark orange icon when active */}
              {this.propValue.input.icon}
            </span>
          </InputAdornment>
        );
      } else {
        return null;
      }
    } else {
      return null;
    }
  }

  addLabel() {
    if (this.propValue.input.icon) {
      if (!this.showIconLeft) {
        return (
          <div style={{ display: "flex", zIndex: 1 }}>
            <div style={{ marginRight: "5px", color: "#CC7733" }}> {/* Dark orange icon */}
              {this.propValue.input.icon}
            </div>
            <span style={{ color: "#1a3c2a" }}>
              {this.propValue.input.title}
            </span>
            <label
              hidden={!this.propValue.input.required}
              style={{ color: "#CC4400" }} // Dark orange asterisk
            >
              *
            </label>
          </div>
        );
      } else {
        return (
          <div style={{ display: "flex", zIndex: 1 }}>
            <span style={{ color: "#1a3c2a" }}>
              {this.propValue.input.title}
            </span>
            <label
              hidden={!this.propValue.input.required}
              style={{ color: "#CC4400" }} // Dark orange asterisk
            >
              *
            </label>
          </div>
        );
      }
    } else {
      return (
        <div style={{ display: "flex", zIndex: 1 }}>
          <span style={{ color: "#1a3c2a" }}>{this.propValue.input.title}</span>
          <label
            hidden={!this.propValue.input.required}
            style={{ color: "#CC4400" }} // Dark orange asterisk
          >
            *
          </label>
        </div>
      );
    }
  }

  //**************** Event *****************/
  handleChange(e) {
    this.setValue(e.target.value);
    if (e.target.value) {
      this.setshowIconLeft(true);
    } else {
      this.setshowIconLeft(false);
    }
  }

  togglePasswordVisibility = () => {
    const newShowPassword = !this.showPassword;
    this.setShowPassword(newShowPassword);
    
    if (newShowPassword) {
      this.settypeInput("text");
    } else {
      this.settypeInput("password");
    }
  };

  checkInputType() {
    if (this.propValue.input.type == "password") {
      if (this.showPassword) {
        return "text";
      } else {
        return "password";
      }
    } else {
      return this.typeInput;
    }
  }

  OnchangeTriggerChangeToAutoCorrection(e, setInput, isCorrect) {
    setInput((prevState) => ({
      ...prevState,
      value: e,
      is_correct: isCorrect,
    }));
  }
}