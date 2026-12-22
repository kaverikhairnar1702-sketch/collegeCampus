
import { useEffect } from "react";
import {
  CheckCircle,
  AlertCircle,
  AlertTriangle,
  X,
} from "lucide-react";
import "./Notification.css";

const notificationIcons = {
  success: CheckCircle,
  error: AlertCircle,
  warning: AlertTriangle,
};

export default function Notification({
  type = "success",
  message,
  onClose,
}) {
  useEffect(() => {
    if (!message) return;

    const timer = setTimeout(() => {
      onClose?.();
    }, 3500);

    return () => clearTimeout(timer);
  }, [message, onClose]);

  if (!message) return null;

  const Icon = notificationIcons[type] || CheckCircle;

  return (
    <div className={`app-notification ${type}`} role="status">
      <Icon size={21} />

      <span>{message}</span>

      <button onClick={onClose} aria-label="Close notification">
        <X size={17} />
      </button>
    </div>
  );
}
