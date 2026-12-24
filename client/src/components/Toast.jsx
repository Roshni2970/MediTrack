import { useEffect, useRef } from "react";
import { CheckIcon, AlertIcon } from "./Icons.jsx";

// A small message at the bottom of the screen that hides itself after 3 seconds.
function Toast({ message, type = "success", onClose }) {
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  useEffect(() => {
    const timer = setTimeout(() => {
      if (onCloseRef.current) onCloseRef.current();
    }, 3000);
    return () => clearTimeout(timer);
  }, [message, type]);

  return (
    <div className={"toast toast-" + type} role="status">
      {type === "success" ? <CheckIcon size={18} /> : <AlertIcon size={18} />}
      <span>{message}</span>
    </div>
  );
}

export default Toast;
