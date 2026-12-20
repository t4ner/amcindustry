import { useEffect, useState } from "react";
import PropTypes from "prop-types";
import { useLoadScript } from "@react-google-maps/api";

function LoadedMap({ apiKey, children }) {
  const { isLoaded, loadError } = useLoadScript({ googleMapsApiKey: apiKey });
  if (loadError) return <p role="status">Map unavailable.</p>;
  return isLoaded ? children : null;
}
LoadedMap.propTypes = { apiKey: PropTypes.string.isRequired, children: PropTypes.node };

export default function RuntimeMap({ children }) {
  const [key, setKey] = useState(null);
  useEffect(() => {
    const controller = new AbortController();
    fetch("/maps-config.json", { signal: controller.signal, cache: "no-store" })
      .then(response => response.ok ? response.json() : null)
      .then(config => {
        const value = config?.googleMapsApiKey;
        if (!controller.signal.aborted) setKey(typeof value === "string" ? value.trim() : "");
      })
      .catch(() => { if (!controller.signal.aborted) setKey(""); });
    return () => controller.abort();
  }, []);
  if (key === null) return null;
  return key ? <LoadedMap apiKey={key}>{children}</LoadedMap> : <p role="status">Map unavailable.</p>;
}
RuntimeMap.propTypes = { children: PropTypes.node };
