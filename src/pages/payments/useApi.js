import { useCallback, useEffect, useState } from "react";
import axios from "axios";

// GET helper for the payment pages. `path` starts after /api/.
export default function useApi(path, params) {
  const [data, setData] = useState(null);
  const [version, setVersion] = useState(0);
  const key = JSON.stringify(params || {});
  const reload = useCallback(() => setVersion((v) => v + 1), []);

  useEffect(() => {
    let live = true;
    axios
      .get(`${process.env.REACT_APP_API}/api/${path}`, { params: JSON.parse(key) })
      .then((res) => live && setData(res.data.data))
      .catch((err) => live && alert(err.response?.data?.message || err.message));
    return () => {
      live = false;
    };
  }, [path, key, version]);

  return [data, reload];
}
