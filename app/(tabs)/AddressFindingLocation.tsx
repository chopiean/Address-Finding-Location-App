import * as Location from "expo-location";
import React, { useEffect, useState } from "react";
import { Alert, Button, StyleSheet, TextInput, View } from "react-native";
import type { Region } from "react-native-maps";
import MapView, { LatLng, Marker } from "react-native-maps";

export default function AddressFindingLocation() {
  const [address, setAddress] = useState("");
  const [region, setRegion] = useState<Region>({
    latitude: 60.1699,
    longitude: 24.9384,
    latitudeDelta: 0.05,
    longitudeDelta: 0.05,
  });
  const [marker, setMarker] = useState<LatLng | null>(null);

  useEffect(() => {
    const getLocation = async () => {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        Alert.alert("Permission denied", "Location permission is required.");
        return;
      }

      try {
        const position = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.High,
        });

        const { latitude, longitude } = position.coords;

        setRegion({
          latitude,
          longitude,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        });
        setMarker({ latitude, longitude });
      } catch (error: any) {
        console.error("Location error:", error);
        Alert.alert("Error getting location", error.message);
      }
    };

    getLocation();
  }, []);

  const showAddressOnMap = async () => {
    if (!address) return;

    try {
      const response = await fetch(
        `https://geocode.maps.co/search?q=${encodeURIComponent(address)}`
      );
      const data = await response.json();

      if (Array.isArray(data) && data.length > 0) {
        const { lat, lon } = data[0];
        const latitude = parseFloat(lat);
        const longitude = parseFloat(lon);

        setRegion({
          latitude,
          longitude,
          latitudeDelta: 0.01,
          longitudeDelta: 0.01,
        });
        setMarker({ latitude, longitude });
      } else {
        Alert.alert("Address not found!");
      }
    } catch (error) {
      console.error("Fetch error", error);
      Alert.alert("Error fetching location!");
    }
  };

  return (
    <View style={{ flex: 1 }}>
      <MapView style={{ flex: 1 }} region={region}>
        {marker && <Marker coordinate={marker} />}
      </MapView>
      <View style={styles.inputContainer}>
        <TextInput
          placeholder="Enter address"
          style={styles.input}
          value={address}
          onChangeText={setAddress}
        />
        <Button title="Show" onPress={showAddressOnMap} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  inputContainer: {
    flexDirection: "row",
    padding: 10,
    backgroundColor: "#fff",
    alignItems: "center",
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#ccc",
    padding: 8,
    marginRight: 10,
    borderRadius: 5,
    color: "black",
  },
});
