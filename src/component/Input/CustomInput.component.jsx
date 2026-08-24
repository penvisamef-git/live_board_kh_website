import React, { useEffect, useState } from "react";
import { TextField, InputAdornment, IconButton } from "@mui/material";
import { FaEyeSlash } from "react-icons/fa";
import { FaRegEye } from "react-icons/fa";
import "./CustomInput.style.css";
import { CustomInputScript } from "./CustomInput.script";

function CustomInput(props) {
  const propValue = props.props;
  const [showPassword, setShowPassword] = useState(false);
  const [showIconLeft, setshowIconLeft] = useState(false);
  const [value, setValue] = useState(propValue.input.value);
  const [typeInput, settypeInput] = useState(
    propValue.input.type || "text"
  );

  const script = new CustomInputScript(
    propValue,
    showIconLeft,
    setValue,
    setshowIconLeft,
    setShowPassword,
    typeInput,
    showPassword,
    settypeInput,
  );

  useEffect(() => {
    settypeInput(propValue.input.type || "text");
  }, [propValue.input.type]);

  // ✅ Check if it's datetime-local to hide the clear button
  const isDateTimeLocal = propValue.input.type === "datetime-local";

  return (
    <div className="holder-custom-input" key={propValue.key}>
      <TextField
        disabled={propValue.mode == "view" ? true : false}
        id={propValue.input.id}
        label={
          <div className="siemreap-regular" style={{ paddingTop: "1.5px" }}>
            {script.addLabel()}
          </div>
        }
        variant="outlined"
        value={propValue.input.value}
        onChange={(e) => {
          script.handleChange(e);
          props.event("change", e.target.value, propValue);
        }}
        fullWidth
        type={script.checkInputType()}
        sx={{
          ...(propValue.input.is_correct == true
            ? script.styleCorrect
            : script.styleWrong),
          "& .MuiInputBase-input": {
            color: propValue.input.readonly == true ? "gray" : "#1a3c2a",
          },
          // ✅ Hide clear button for datetime-local
          ...(isDateTimeLocal && {
            "& .MuiInputAdornment-root": {
              display: "none !important",
            },
            "& .MuiIconButton-root": {
              display: "none !important",
            },
            "& .MuiOutlinedInput-notchedOutline": {
              paddingRight: "14px !important",
            },
          }),
        }}
        InputProps={{
          readOnly: propValue.input.readonly,
          startAdornment: script.addIconLeft(),
          endAdornment: (
            <IconButton
              sx={{
                backgroundColor: "white",
                zIndex: 1,
                marginRight: "-1px",
                color: "#CC4400",
                "&:hover": {
                  backgroundColor: "#fff5e6",
                  color: "#E85D04",
                },
                // ✅ Hide icon button for datetime-local
                display: isDateTimeLocal ? "none !important" : "inline-flex",
              }}
              hidden={propValue.input.type != "password" || isDateTimeLocal}
              onClick={script.togglePasswordVisibility}
            >
              {showPassword ? <FaEyeSlash /> : <FaRegEye />}
            </IconButton>
          ),
        }}
      />
      <div hidden={propValue.input.is_correct} className="holder-error">
        <label style={{ fontSize: "12px", color: "#dc2626" }}>
          {propValue.input.error}
        </label>
      </div>
    </div>
  );
}

export default CustomInput;