import React, { useEffect, useState } from "react";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Line, // Garder Line pour la surcouche visuelle de l'AreaChart
} from "recharts";

const API = "https://jo-diamagnetic-adriene.ngrok-free.dev/api";

const styles = `
.stats-page-container {
  display: flex;
  flex-direction: column;
  padding: 40px;
  width: 92.3vw;
  min-height: 70vh;
  background-color: #f8f9fa;
  font-family: 'Inter', sans-serif;
}

.charts-grid {
  display: flex;
  justify-content: space-between;
  gap: 25px;
  width: 100%;
}

/* ⚡ Les deux charts sont maintenant côte à côte */
.chart-box {
  flex: 1 1 45%;
  max-width: 45%;
  background: white;
  border-radius: 16px;
  box-shadow: 0 6px 15px rgba(0, 0, 0, 0.1);
  padding: 25px;
  display: flex;
  flex-direction: column;
  align-items: center;
  transition: 0.3s;
}

.chart-box:hover {
  transform: translateY(-5px);
  box-shadow: 0 10px 25px rgba(0, 0, 0, 0.15);
}

.chart-title {
  color: #333;
  font-size: 1.4rem;
  font-weight: 600;
  margin-bottom: 20px;
  text-align: center;
}

/* ⚡ On réduit légèrement la hauteur pour un meilleur équilibre */
.chart-container {
    width: 100%;
    height: 320px;
}

/* 📱 Mobile: tout redeviens vertical */
@media (max-width: 900px) {
  .charts-grid {
    flex-direction: column;
    gap: 30px;
  }
  .chart-box {
    max-width: 100%;
    width: 100%;
  }
}
`;


// Couleurs utilisées pour le Pie Chart, ajustées strictement : 
// Vide (Bleu), Pleine (Rouge), Moyenne (Jaune), Détruite (Gris)

/**
 * Formate une chaîne de date ISO (YYYY-MM-DDTHH...) au format JJ/MM/AAAA.
 * @param {string} isoString - La chaîne de date ISO.
 * @returns {string} La date formatée.
 */
const formatDate = (isoString) => {
  if (!isoString) return '';
  try {
      const datePart = isoString.split('T')[0]; 
      const [year, month, day] = datePart.split('-');
      return `${day}/${month}/${year}`; 
  } catch (e) {
      console.error("Erreur de formatage de la date:", isoString, e);
      return isoString;
  }
};


/**
 * Ajoute la couleur appropriée à chaque entrée de données selon l'état (etat).
 * @param {Array<Object>} data - Les données des états.
 * @returns {Array<Object>} Les données avec le champ 'color' ajouté.
 */
const formatDataWithColor = (data) => {
    // Mapping strict des couleurs
    const colorMap = {
        "vide": "#4a90e2",   // Bleu
        "pleine": "#ef4444", // Rouge Vif
        "moyenne": "#facc15",// Jaune Vif
        "détruit": "#6b7280", // Gris (Officiel)
    };

    return data.map((item) => {
        const etatName = item.etat;
        // Utilise la couleur mappée ou un gris neutre par défaut si l'état est inconnu
        const color = colorMap[etatName] || "#cccccc"; 
        
        return {
            ...item,
            color: color,
        };
    });
};


export default function StatsPage() {
  const [etatData, setEtatData] = useState([]);
  const [signalementsData, setSignalementsData] = useState([]);
  
  // Couleurs pour le dégradé du Line Chart
  const gradientId = "colorSignalements";
  const lineColor = "#1e3a8a"; // Bleu foncé pour la ligne

  useEffect(() => {
    // --- Logique de récupération de données pour les états (Pie Chart) ---
    fetch(API + "/stats/etat", {
    headers: {
      "ngrok-skip-browser-warning": "true"
    }
  })
      .then(res => res.json())
      .then(data => {
          const dataWithColors = formatDataWithColor(data);
          setEtatData(dataWithColors);
      })
      .catch(error => console.error("Erreur de récupération des états:", error));

    // --- Logique de récupération de données pour les signalements (Area Chart) ---
    fetch(API + "/stats/signalements", {
    headers: {
      "ngrok-skip-browser-warning": "true"
    }
  })
      .then(res => res.json())
      .then(data => {
          // Formatage des dates ici avant de définir le state
          const formattedData = data.map(item => ({
              ...item,
              date: formatDate(item.date) 
          }));
          setSignalementsData(formattedData);
      })
      .catch(error => console.error("Erreur de récupération des signalements:", error));
    // -----------------------------------------
  }, []);

  return (
    <div className="stats-page-container">
      {/* Intégration du CSS pour la mise en forme */}
      <style>{styles}</style>

      <h1 className="main-title"></h1>

      <div className="charts-grid">

        {/* 1. Répartition des états (Donut Chart) */}
        <div className="chart-box">
          <h3 className="chart-title">Répartition des états des poubelles</h3>
          
          <div className="chart-container">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={etatData}
                  dataKey="value"
                  nameKey="etat"
                  cx="50%"
                  cy="50%"
                  innerRadius={90} /* Taille Donut ajustée */
                  outerRadius={140} /* Taille Donut ajustée */
                  paddingAngle={3} /* Petit espacement pour l'effet */
                  labelLine={false}
                >
                  {/* Application des couleurs et des cellules */}
                  {etatData.map((entry, index) => (
                    <Cell
                      key={`cell-pie-${index}`}
                      fill={entry.color}
                      stroke="#fff" /* Bordure blanche pour séparer les tranches */
                      strokeWidth={1}
                    />
                  ))}
                </Pie>
                <Tooltip 
                    formatter={(value, name) => [`${value} Unités`, name]}
                    contentStyle={{ 
                        borderRadius: '10px', 
                        boxShadow: '0 4px 10px rgba(0,0,0,0.1)', 
                        border: 'none' 
                    }}
                    labelStyle={{ fontWeight: 'bold', color: '#1e3a8a' }}
                />
                <Legend 
                    layout="horizontal" 
                    verticalAlign="bottom" 
                    align="center"
                    iconType="circle"
                    wrapperStyle={{ paddingTop: '15px' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 2. Évolution des signalements (Area/Line Chart avec dégradé) */}
        <div className="chart-box">
          <h3 className="chart-title">Évolution des signalements (Tendance Historique)</h3>

          <div className="chart-container">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={signalementsData} margin={{ top: 10, right: 30, left: 20, bottom: 5 }}>
                {/* Définition du dégradé pour la zone sous la ligne */}
                <defs>
                    <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor={lineColor} stopOpacity={0.8}/>
                        <stop offset="95%" stopColor={lineColor} stopOpacity={0.05}/>
                    </linearGradient>
                </defs>

                <CartesianGrid strokeDasharray="4 4" stroke="#e0e0e0" />
                <XAxis 
                    dataKey="date" // Utilise les dates déjà formatées (JJ/MM/AAAA)
                    tick={{ fill: '#666', fontSize: 12 }}
                    padding={{ left: 20, right: 20 }}
                />
                <YAxis 
                    label={{ value: 'Nombre de Signalements', angle: -90, position: 'insideLeft', fill: '#666', fontWeight: 500 }}
                    tick={{ fill: '#666', fontSize: 12 }}
                />
                <Tooltip 
                    labelFormatter={(label) => `Date: ${label}`}
                    formatter={(value) => [`${value}`, 'Signalements']}
                    contentStyle={{ 
                        borderRadius: '10px', 
                        boxShadow: '0 4px 10px rgba(0,0,0,0.1)',
                        border: 'none'
                    }}
                    labelStyle={{ color: '#1e3a8a' }}
                />
                <Legend 
                    verticalAlign="top" 
                    height={36} 
                />

                {/* La zone avec le dégradé */}
                <Area 
                    type="monotone" 
                    dataKey="count" 
                    stroke={lineColor} 
                    fillOpacity={1} 
                    fill={`url(#${gradientId})`} 
                    name="Signalements Totaux"
                />

                {/* La ligne par-dessus pour la clarté */}
                <Line
                  type="monotone"
                  dataKey="count"
                  stroke={lineColor} 
                  strokeWidth={3}
                  dot={{ r: 4, fill: lineColor, strokeWidth: 1 }}
                  activeDot={{ r: 7, stroke: lineColor, strokeWidth: 2, fill: '#fff' }}
                  legendType="none" // Ne pas afficher deux entrées de légende
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}