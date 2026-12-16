import { useEffect } from "react";
import L from "leaflet";
import {
  MapContainer,
  TileLayer,
  GeoJSON,
  CircleMarker,
  Popup,
  useMap,
  useMapEvents,
} from "react-leaflet";

function FitMapBounds({ secteurs, sites }) {
  const map = useMap();

  useEffect(() => {
    const features = secteurs
      .filter((secteur) => secteur.geometry)
      .map((secteur) => ({
        type: "Feature",
        properties: {
          libelle: secteur.libelle,
        },
        geometry: secteur.geometry,
      }));

    const geoJsonLayer = L.geoJSON({
      type: "FeatureCollection",
      features,
    });

    const bounds = geoJsonLayer.getBounds();

    sites.forEach((site) => {
      const coordinates = site.location?.coordinates;

      if (coordinates?.length === 2) {
        const [longitude, latitude] = coordinates;
        bounds.extend([latitude, longitude]);
      }
    });

    if (bounds.isValid()) {
      map.fitBounds(bounds, { padding: [30, 30] });
    }
  }, [map, secteurs, sites]);

  return null;
}

function MapClickHandler({ onSelectPosition, disablePick }) {
  useMapEvents({
    click(e) {
      if (!disablePick && onSelectPosition) {
        onSelectPosition({
          lat: Number(e.latlng.lat.toFixed(6)),
          lng: Number(e.latlng.lng.toFixed(6)),
        });
      }
    },
  });
  return null;
}

function ClientMap({
  secteurs,
  sites,
  selectedPosition = null,
  onSelectPosition = null,
  onEditSite = null,
  disablePick = false,
}) {
  const activeSecteurs = secteurs.filter(
    (secteur) => secteur.actif && secteur.geometry,
  );

  return (
    <MapContainer
      center={[32.2, -8.0]}
      zoom={9}
      scrollWheelZoom={true}
      style={{ height: "600px", width: "100%" }}
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      <MapClickHandler
        onSelectPosition={onSelectPosition}
        disablePick={disablePick}
      />

      <FitMapBounds secteurs={activeSecteurs} sites={sites} />

      {activeSecteurs.map((secteur) => (
        <GeoJSON
          key={secteur._id}
          data={{
            type: "Feature",
            properties: {
              libelle: secteur.libelle,
              code: secteur.code,
            },
            geometry: secteur.geometry,
          }}
          style={{
            color: "#2563eb",
            weight: 2,
            fillColor: "#60a5fa",
            fillOpacity: 0.2,
          }}
          onEachFeature={(feature, layer) => {
            layer.bindPopup(
              `<strong>Secteur :</strong> ${feature.properties.libelle}`,
            );

            layer.on("click", (e) => {
              if (disablePick || !onSelectPosition) return;

              onSelectPosition({
                lat: Number(e.latlng.lat.toFixed(6)),
                lng: Number(e.latlng.lng.toFixed(6)),
              });
            });
          }}
        />
      ))}

      {sites.map((site) => {
        const coordinates = site.location?.coordinates;

        if (!coordinates || coordinates.length !== 2) {
          return null;
        }

        const [longitude, latitude] = coordinates;

        return (
          <CircleMarker
            key={site._id}
            center={[latitude, longitude]}
            radius={8}
            pathOptions={{
              color: "#ffffff",
              weight: 2,
              fillColor: "#dc2626",
              fillOpacity: 1,
            }}
          >
            <Popup>
              <div>
                <strong>{site.nom}</strong>
                <br />
                {site.adresse}
                <br />
                Secteur : {site.secteur?.libelle || "Non renseigné"}
              </div>
              <br />
              <button
                type="button"
                className="ui-button ui-button-primary mt-2 min-h-9 px-3 py-2 text-xs"
                onClick={() => onEditSite?.(site)}
              >
                Modifier ce site
              </button>
            </Popup>
          </CircleMarker>
        );
      })}
      {selectedPosition && (
        <CircleMarker
          center={[selectedPosition.lat, selectedPosition.lng]}
          radius={9}
          pathOptions={{
            color: "#ffffff",
            weight: 2,
            fillColor: "#16a34a",
            fillOpacity: 1,
          }}
        >
          <Popup>Position sélectionnée</Popup>
        </CircleMarker>
      )}
    </MapContainer>
  );
}

export default ClientMap;
