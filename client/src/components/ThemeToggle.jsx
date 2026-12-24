import { useState } from "react";
import { SunIcon, MoonIcon } from "./Icons.jsx";

// Switches between light (default airy glass) and dark (deep navy glass) mode.
function ThemeToggle({ className = "", showLabel = false }) {
  const [theme, setTheme] = useState(
    document.documentElement.getAttribute("data-theme") || "light"
  );

  function toggleTheme() {
    const nextTheme = theme === "dark" ? "light" : "dark";
    document.documentElement.setAttribute("data-theme", nextTheme);
    try {
      localStorage.setItem("theme", nextTheme);
    } catch (error) {
      // saving is optional
    }
    setTheme(nextTheme);
  }

  const label = theme === "dark" ? "Light mode" : "Dark mode";

  return (
    <button
      type="button"
      className={"theme-toggle " + className}
      onClick={toggleTheme}
      aria-label={"Switch to " + label.toLowerCase()}
      title={label}
    >
      {theme === "dark" ? <SunIcon size={18} /> : <MoonIcon size={18} />}
      {showLabel && <span>{label}</span>}
    </button>
  );
}

export default ThemeToggle;
