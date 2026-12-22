import { useEffect, useRef } from "react";
import maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { getMarketplaceMappers } from "../../constants/marketplaceData";
import { m } from "../../paraglide/messages";

const BASEMAP_STYLE_URL = "https://tiles.openfreemap.org/styles/positron";

// Same attribution OpenAerialMap shows for the OpenFreeMap basemap.
const OPENFREEMAP_ATTRIBUTION =
  '<a href="https://openfreemap.org" target="_blank" rel="noreferrer">OpenFreeMap</a> ' +
  '<a href="https://www.openmaptiles.org/" target="_blank" rel="noreferrer">&copy; OpenMapTiles</a> ' +
  'Data from <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a>';

// The pin is ~24px tall and anchored at its tip, so lift the popup above it.
const POPUP_OFFSET: maplibregl.Offset = {
  top: [0, 4],
  "top-left": [0, 4],
  "top-right": [0, 4],
  bottom: [0, -28],
  "bottom-left": [0, -28],
  "bottom-right": [0, -28],
  left: [12, -14],
  right: [-12, -14],
  center: [0, 0],
};

function createPinElement(label: string): HTMLButtonElement {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "marketplace-mappers__pin";
  button.setAttribute("aria-label", label);
  const icon = document.createElement("wa-icon");
  icon.setAttribute("family", "classic");
  icon.setAttribute("variant", "solid");
  icon.setAttribute("name", "location-dot");
  button.append(icon);
  return button;
}

function createPopupContent(
  country: string,
  region: string,
  count: number,
): HTMLElement {
  const content = document.createElement("div");
  content.className = "marketplace-mappers__popup-content";
  const title = document.createElement("p");
  title.className = "marketplace-mappers__popup-country";
  title.textContent = country;
  const regionText = document.createElement("p");
  regionText.className = "marketplace-mappers__popup-region";
  regionText.textContent = region;
  const countText = document.createElement("p");
  countText.className = "marketplace-mappers__popup-count";
  countText.textContent =
    count === 1
      ? m.marketplace_mappers_popup_count_one()
      : m.marketplace_mappers_popup_count({ count });
  content.append(title, regionText, countText);
  return content;
}

function MarketplaceMappersMap() {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const mappers = getMarketplaceMappers();
    const bounds = new maplibregl.LngLatBounds();
    for (const item of mappers) {
      bounds.extend([item.location.lon, item.location.lat]);
    }

    const map = new maplibregl.Map({
      container: containerRef.current,
      style: BASEMAP_STYLE_URL,
      bounds,
      fitBoundsOptions: { padding: 40 },
      renderWorldCopies: false,
      attributionControl: false,
      scrollZoom: false,
      dragRotate: false,
      touchPitch: false,
    });
    mapRef.current = map;

    map.addControl(
      new maplibregl.AttributionControl({
        compact: true,
        customAttribution: OPENFREEMAP_ATTRIBUTION,
      }),
    );
    map.addControl(new maplibregl.NavigationControl({ showCompass: false }));

    // Hide labels so the basemap stays as plain and grey as the design.
    map.on("load", () => {
      for (const layer of map.getStyle().layers) {
        if (layer.type === "symbol") {
          map.setLayoutProperty(layer.id, "visibility", "none");
        }
      }
    });

    // A single popup instance keeps at most one open at a time.
    const popup = new maplibregl.Popup({
      closeButton: true,
      offset: POPUP_OFFSET,
      className: "marketplace-mappers__popup",
    });

    for (const item of mappers) {
      const pin = createPinElement(
        item.vendors_count === 1
          ? m.marketplace_mappers_pin_label_one({ country: item.country })
          : m.marketplace_mappers_pin_label({
              country: item.country,
              count: item.vendors_count,
            }),
      );
      pin.addEventListener("click", (event) => {
        event.stopPropagation();
        popup
          .setLngLat([item.location.lon, item.location.lat])
          .setDOMContent(
            createPopupContent(item.country, item.region, item.vendors_count),
          )
          .addTo(map);
      });
      new maplibregl.Marker({ element: pin, anchor: "bottom" })
        .setLngLat([item.location.lon, item.location.lat])
        .addTo(map);
    }

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  return (
    <div
      ref={containerRef}
      role="region"
      aria-label={m.marketplace_mappers_map_label()}
      className="h-[360px] w-full overflow-hidden rounded-lg lg:h-[560px]"
    />
  );
}

export default MarketplaceMappersMap;
