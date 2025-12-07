import React, { useRef, useEffect, useState } from "react";
import maplibregl from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";

export default function Carte() {
  const mapContainer = useRef(null);
  const mapRef = useRef(null);
  const [poubelles, setPoubelles] = useState([]);
  const [modal, setModal] = useState({ visible: false, message: "" });

  // 🔹 Récupération des poubelles
  const fetchPoubelles = async () => {
    try {
      const res = await fetch(
        "https://jo-diamagnetic-adriene.ngrok-free.dev/api/poubelles",{
         headers: {
           "ngrok-skip-browser-warning": "true"
          }
    });
      const data = await res.json();
      setPoubelles(data);
    } catch (err) {
      console.error("Erreur fetch poubelles:", err);
    }
  };

  useEffect(() => {
    fetchPoubelles();
    const interval = setInterval(fetchPoubelles, 15000);
    return () => clearInterval(interval);
  }, []);

  // 🔹 Initialisation de la carte
  useEffect(() => {
    if (!mapContainer.current || mapRef.current) return;

    const map = new maplibregl.Map({
      container: mapContainer.current,
      style: "https://basemaps.cartocdn.com/gl/positron-gl-style/style.json",
      center: [47.0833, -21.4333],
      zoom: 12,
    });

    map.addControl(new maplibregl.NavigationControl(), "top-right");
    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // 🔹 Ajout des marqueurs
  useEffect(() => {
    if (!mapRef.current) return;
    const map = mapRef.current;

    // Supprimer anciens markers
    if (map.markers) map.markers.forEach((m) => m.remove());
    map.markers = [];

    poubelles.forEach((p) => {
      const el = document.createElement("div");
      el.style.width = "0";
      el.style.height = "0";
      el.style.borderLeft = "20px solid transparent";
      el.style.borderRight = "20px solid transparent";

      let couleur = "blue";
      let shouldFlash = false;

      if (p.capacite_signalement) {
        switch (p.capacite_signalement.toLowerCase()) {
          case "moyenne":
            couleur = "yellow";
            break;
          case "pleine":
            couleur = "red";
            shouldFlash = true;
            break;
          case "détruit":
            couleur = "gray";
            shouldFlash = true;
            break;
        }
      }

      el.style.borderBottom = `40px solid ${couleur}`;
      el.style.cursor = "pointer";
      if (shouldFlash) el.classList.add("marker-flash");

      const marker = new maplibregl.Marker({ element: el, anchor: "bottom" })
        .setLngLat([p.longitude, p.latitude])
        .addTo(map);

      // 🔹 Création du popup avec bouton Débloquer
      const popupEl = document.createElement("div");

      const title = document.createElement("strong");
      title.textContent = p.nom;
      popupEl.appendChild(title);
      popupEl.appendChild(document.createElement("br"));

      const etat = document.createElement("span");
      etat.textContent = `État : ${p.capacite_signalement || "Aucun signalement"}`;
      popupEl.appendChild(etat);
      popupEl.appendChild(document.createElement("br"));

      if (p.bloquee) {
        const btn = document.createElement("button");
        btn.textContent = "RÉSOLU / DÉBLOQUER";
        btn.style.backgroundColor = "#2e7d32";
        btn.style.color = "#fff";
        btn.style.border = "none";
        btn.style.borderRadius = "6px";
        btn.style.padding = "5px 10px";
        btn.style.cursor = "pointer";
        btn.style.marginTop = "5px";

        btn.addEventListener("click", async () => {
          try {
            await fetch(
              `https://jo-diamagnetic-adriene.ngrok-free.dev/api/poubelles/debloquer/${p.id}`,
              { method: "PUT" }
            );
            fetchPoubelles();
            setModal({
              visible: true,
              message: `La poubelle "${p.nom}" a été débloquée et remise à vide !`,
            });
          } catch (err) {
            console.error(err);
            setModal({ visible: true, message: "Erreur lors du déblocage." });
          }
        });

        popupEl.appendChild(btn);
      }

      const popup = new maplibregl.Popup({ offset: 25, closeButton: false })
        .setDOMContent(popupEl);

      marker.setPopup(popup);
      map.markers.push(marker);
    });
  }, [poubelles]);

  return (
    <>
      <div
        ref={mapContainer}
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          width: "100vw",
          height: "100vh",
        }}
      />

      {/* 🔹 Modal simple */}
      {modal.visible && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            width: "100vw",
            height: "100vh",
            backgroundColor: "rgba(0,0,0,0.5)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            zIndex: 9999,
          }}
          onClick={() => setModal({ visible: false, message: "" })}
        >
          <div
            style={{
              backgroundColor: "#fff",
              padding: "20px 30px",
              borderRadius: "8px",
              maxWidth: "400px",
              textAlign: "center",
              boxShadow: "0 4px 10px rgba(0,0,0,0.3)",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <p style={{ marginBottom: "15px" }}>{modal.message}</p>
            <button
              style={{
                padding: "6px 12px",
                borderRadius: "6px",
                border: "none",
                backgroundColor: "#2e7d32",
                color: "#fff",
                cursor: "pointer",
              }}
              onClick={() => setModal({ visible: false, message: "" })}
            >
              OK
            </button>
          </div>
        </div>
      )}

      {/* 🔹 Styles flash */}
      <style>{`
        .marker-flash {
          animation: flash-animation 1s steps(1, end) infinite;
        }
        @keyframes flash-animation {
          50% { opacity: 0; }
        }
      `}</style>
    </>
  );
}
