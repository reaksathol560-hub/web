import logo from "../assets/logo.png";

export const RESTAURANT_NAME = "Sery Mom Restaurant";

/**
 * Displays the Sery Mom Restaurant circular emblem and optional brand name.
 */
function BrandLogo({ size = 32, showName = true, layout = "horizontal", dark = false }) {
  const image = (
    <img
      src={logo}
      alt={`${RESTAURANT_NAME} logo`}
      style={{
        width: size,
        height: size,
        borderRadius: "50%",
        objectFit: "cover",
        flexShrink: 0,
      }}
    />
  );

  if (!showName) {
    return image;
  }

  if (layout === "sidebar") {
    return (
      <div style={{ display: "flex", alignItems: "center", gap: 10, overflow: "hidden" }}>
        {image}
        <div style={{ display: "flex", flexDirection: "column", lineHeight: 1.2, overflow: "hidden" }}>
          <span
            className="nav-label"
            style={{ color: "#ffffff", fontWeight: 700, fontSize: 15, whiteSpace: "nowrap" }}
          >
            Sery Mom
          </span>
          <span
            style={{
              color: "#f59e0b",
              fontSize: 11,
              fontWeight: 500,
              letterSpacing: "0.04em",
              textTransform: "uppercase",
            }}
          >
            Restaurant
          </span>
        </div>
      </div>
    );
  }

  return (
    <div
      style={{
        display: "flex",
        flexDirection: layout === "vertical" ? "column" : "row",
        alignItems: "center",
        gap: 10,
      }}
    >
      {image}
      <span
        style={{
          fontSize: layout === "vertical" ? 20 : 14,
          fontWeight: layout === "vertical" ? 700 : 600,
          color: dark ? "#ffffff" : "#1f2937",
          lineHeight: 1.2,
          textAlign: layout === "vertical" ? "center" : "left",
        }}
      >
        {RESTAURANT_NAME}
      </span>
    </div>
  );
}

export default BrandLogo;
