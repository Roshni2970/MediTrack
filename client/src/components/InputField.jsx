import { useState } from "react";
import { EyeIcon, EyeOffIcon } from "./Icons.jsx";

// One labelled input with an icon. Password fields get a show/hide button.
// "name" is also used as the id, so the label is linked to the input.
function InputField({ name, label, icon, type = "text", hint, ...rest }) {
  const [showPassword, setShowPassword] = useState(false);

  const isPassword = type === "password";
  const inputType = isPassword && showPassword ? "text" : type;

  return (
    <div className="field">
      <label htmlFor={name}>{label}</label>
      <div className="input-wrap">
        {icon && <span className="input-icon">{icon}</span>}
        <input
          id={name}
          name={name}
          type={inputType}
          className={icon ? "has-icon" : ""}
          {...rest}
        />
        {isPassword && (
          <button
            type="button"
            className="input-toggle"
            onClick={() => setShowPassword(!showPassword)}
            aria-label={showPassword ? "Hide password" : "Show password"}
          >
            {showPassword ? <EyeOffIcon size={18} /> : <EyeIcon size={18} />}
          </button>
        )}
      </div>
      {hint && <small className="hint">{hint}</small>}
    </div>
  );
}

export default InputField;
