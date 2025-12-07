import React, { useEffect, useState, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  ActivityIndicator,
  TouchableOpacity,
  Modal,
  Alert,
} from "react-native";
import MapView, { Marker, Circle } from "react-native-maps";
import * as Location from "expo-location";
import { Stack } from "expo-router";

type Poubelle = {
  id: number;
  nom: string;
  latitude: string;
  longitude: string;
  capacite: number;
  etat: string;
  bloquee: number;
  capacite_signalement: string | null;
};

export default function Search() {
  const [location, setLocation] = useState<{ latitude: number; longitude: number } | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [poubelles, setPoubelles] = useState<Poubelle[]>([]);
  const [selectedPoubelle, setSelectedPoubelle] = useState<Poubelle | null>(null);
  const [modalVisible, setModalVisible] = useState(false);

  const BACKEND_URL = "https://jo-diamagnetic-adriene.ngrok-free.dev";

  const defaultRegion = {
    latitude: -21.4333,
    longitude: 47.0833,
    latitudeDelta: 0.02,
    longitudeDelta: 0.02,
  };

  const fetchPoubelles = useCallback(async () => {
    try {
      const res = await fetch(`${BACKEND_URL}/api/poubelles`);
      const data: Poubelle[] = await res.json();
      setPoubelles(data);
    } catch (err) {
      console.log("Erreur récupération poubelles:", err);
    }
  }, []);

  const signalerPoubelle = async (poubelle_id: number, capacite: string) => {
    try {
      const res = await fetch(`${BACKEND_URL}/api/signalements`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ poubelle_id, capacite }),
      });

      const data = await res.json();

      if (res.status === 403) {
        Alert.alert("Déjà signalée", data.error || "Cette poubelle a déjà été signalée.");
        return;
      }

      if (!res.ok) {
        Alert.alert("Erreur", data.error || "Erreur lors du signalement.");
        return;
      }

      Alert.alert("Succès", data.message || "Signalement envoyé !");
      fetchPoubelles();
    } catch (err) {
      console.log(err);
      Alert.alert("Erreur", "Erreur réseau.");
    }
  };

  // --- LOCALISATION ---
  useEffect(() => {
    (async () => {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== "granted") {
          setErrorMsg("Permission refusée.");
          setLoading(false);
          return;
        }

        const loc = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        });

        setLocation({
          latitude: loc.coords.latitude,
          longitude: loc.coords.longitude,
        });
        setLoading(false);
      } catch (err) {
        console.log(err);
        setErrorMsg("Erreur localisation.");
        setLoading(false);
      }
    })();
  }, []);

  // --- RAFRAÎCHISSEMENT AUTOMATIQUE ----
  useEffect(() => {
    fetchPoubelles(); // première récupération

    const interval = setInterval(() => {
      fetchPoubelles();
    }, 5000); // mise à jour toutes les 5 secondes

    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return (
      <View style={styles.loader}>
        <ActivityIndicator size="large" color="#2e7d32" />
        <Text>Chargement de la localisation...</Text>
      </View>
    );
  }

  const region = location
    ? { ...location, latitudeDelta: 0.02, longitudeDelta: 0.02 }
    : defaultRegion;

  return (
    <View style={styles.container}>
      <Stack.Screen options={{ headerShown: false }} />

      <MapView
        style={styles.map}
        initialRegion={region}
        showsUserLocation={!!location}
        showsMyLocationButton
      >
        <Circle
          center={region}
          radius={1000}
          strokeColor="rgba(46,125,50,0.7)"
          fillColor="rgba(46,125,50,0.15)"
        />

        {location && (
          <Marker
            coordinate={location}
            title="Vous êtes ici"
            pinColor="#2e7d32"
          />
        )}

        {poubelles.map((p) => (
          <Marker
            key={p.id}
            coordinate={{
              latitude: parseFloat(p.latitude),
              longitude: parseFloat(p.longitude),
            }}
            title={p.nom}
            pinColor="#009688"
            onPress={() => {
              setSelectedPoubelle(p);
              setModalVisible(true);
            }}
          />
        ))}
      </MapView>

      <Modal visible={modalVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={{ fontWeight: "bold", fontSize: 16 }}>
              {selectedPoubelle?.nom}
            </Text>

            <Text style={{ marginVertical: 10, color: "#333" }}>
              État actuel signalé : {selectedPoubelle?.capacite_signalement || "Vide"}
            </Text>

            {selectedPoubelle?.bloquee === 1 && (
              <Text style={{ color: "red", fontWeight: "bold", marginBottom: 10 }}>
                ⚠️ Déjà signalée ! En attente d'intervention.
              </Text>
            )}

            <Text>Signaler l’état :</Text>
            <View style={{ flexDirection: "row", justifyContent: "space-between", marginTop: 5 }}>
              {["moyenne", "pleine", "détruit"].map((c) => (
                <TouchableOpacity
                  key={c}
                  style={styles.button}
                  onPress={async () => {
                    if (selectedPoubelle) {
                      await signalerPoubelle(selectedPoubelle.id, c);
                      setModalVisible(false);
                    }
                  }}
                >
                  <Text style={{ color: "#fff", textAlign: "center" }}>{c}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <TouchableOpacity
              style={{ marginTop: 10, alignSelf: "center" }}
              onPress={() => setModalVisible(false)}
            >
              <Text style={{ color: "#900" }}>Annuler</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  map: { flex: 1 },
  loader: { flex: 1, justifyContent: "center", alignItems: "center" },
  modalOverlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.5)",
  },
  modalContent: {
    width: 250,
    backgroundColor: "#fff",
    padding: 20,
    borderRadius: 10,
  },
  button: {
    backgroundColor: "#2e7d32",
    padding: 6,
    borderRadius: 5,
    minWidth: 60,
  },
});
