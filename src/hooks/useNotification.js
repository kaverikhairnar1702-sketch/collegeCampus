
import { useCallback, useState } from "react";

export default function useNotification() {
  const [notification, setNotification] = useState({
    type: "success",
    message: "",
  });

  const notify = useCallback((message, type = "success") => {
    setNotification({ message, type });
  }, []);

  const clearNotification = useCallback(() => {
    setNotification({
      type: "success",
      message: "",
    });
  }, []);

  return {
    notification,
    notify,
    clearNotification,
  };
}
