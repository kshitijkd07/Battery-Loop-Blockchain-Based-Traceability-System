import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Image,
  Dimensions,
} from 'react-native';
import { TextInput, Button, Card, Title, Paragraph, RadioButton } from 'react-native-paper';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { launchImageLibrary, launchCamera } from 'react-native-image-picker';
import Geolocation from 'react-native-geolocation-service';
import NetInfo from '@react-native-community/netinfo';

import { CollectionService } from '../services/CollectionService';
import { LocationService } from '../services/LocationService';
import { DatabaseService } from '../services/DatabaseService';
import { useNetwork } from '../context/NetworkContext';

const { width } = Dimensions.get('window');

const CollectionScreen = ({ navigation }) => {
  const { isConnected } = useNetwork();
  const [loading, setLoading] = useState(false);
  const [currentLocation, setCurrentLocation] = useState(null);
  const [images, setImages] = useState([]);
  
  // Form data
  const [formData, setFormData] = useState({
    species: '',
    commonName: '',
    scientificName: '',
    quantity: '',
    unit: 'kg',
    qualityGrade: 'B',
    harvestMethod: 'cultivated',
    temperature: '',
    humidity: '',
    soilType: '',
    weather: '',
    isOrganic: false,
    certification: '',
    notes: '',
  });

  const speciesOptions = [
    'Ashwagandha',
    'Brahmi',
    'Tulsi',
    'Neem',
    'Amla',
    'Turmeric',
    'Ginger',
    'Aloe Vera',
    'Shatavari',
    'Guduchi',
  ];

  const qualityGrades = [
    { value: 'A', label: 'Grade A (Premium)' },
    { value: 'B', label: 'Grade B (Good)' },
    { value: 'C', label: 'Grade C (Average)' },
    { value: 'D', label: 'Grade D (Below Average)' },
  ];

  const harvestMethods = [
    { value: 'wild', label: 'Wild Collection' },
    { value: 'cultivated', label: 'Cultivated' },
    { value: 'organic', label: 'Organic' },
  ];

  const units = [
    { value: 'kg', label: 'Kilograms' },
    { value: 'g', label: 'Grams' },
    { value: 'lb', label: 'Pounds' },
    { value: 'oz', label: 'Ounces' },
  ];

  useEffect(() => {
    getCurrentLocation();
  }, []);

  const getCurrentLocation = async () => {
    try {
      const hasPermission = await LocationService.requestPermission();
      if (!hasPermission) {
        Alert.alert(
          'Location Permission',
          'Location permission is required to record collection data.',
          [{ text: 'OK' }]
        );
        return;
      }

      const location = await LocationService.getCurrentPosition();
      setCurrentLocation(location);
    } catch (error) {
      console.error('Location error:', error);
      Alert.alert(
        'Location Error',
        'Unable to get current location. Please check your GPS settings.',
        [{ text: 'OK' }]
      );
    }
  };

  const handleImagePicker = () => {
    const options = {
      mediaType: 'photo',
      quality: 0.8,
      maxWidth: 1024,
      maxHeight: 1024,
    };

    Alert.alert(
      'Select Image',
      'Choose an option',
      [
        { text: 'Camera', onPress: () => openCamera(options) },
        { text: 'Gallery', onPress: () => openGallery(options) },
        { text: 'Cancel', style: 'cancel' },
      ]
    );
  };

  const openCamera = (options) => {
    launchCamera(options, (response) => {
      if (response.assets && response.assets[0]) {
        setImages([...images, response.assets[0]]);
      }
    });
  };

  const openGallery = (options) => {
    launchImageLibrary(options, (response) => {
      if (response.assets && response.assets[0]) {
        setImages([...images, response.assets[0]]);
      }
    });
  };

  const removeImage = (index) => {
    const newImages = images.filter((_, i) => i !== index);
    setImages(newImages);
  };

  const handleSubmit = async () => {
    // Validation
    if (!formData.species || !formData.quantity || !currentLocation) {
      Alert.alert('Validation Error', 'Please fill in all required fields and ensure location is available.');
      return;
    }

    setLoading(true);

    try {
      const collectionData = {
        id: `collection_${Date.now()}`,
        collectorId: 'collector_001', // This should come from auth context
        species: formData.species,
        commonName: formData.commonName,
        scientificName: formData.scientificName,
        latitude: currentLocation.latitude,
        longitude: currentLocation.longitude,
        altitude: currentLocation.altitude || 0,
        collectionDate: new Date().toISOString(),
        quantity: parseFloat(formData.quantity),
        unit: formData.unit,
        qualityGrade: formData.qualityGrade,
        harvestMethod: formData.harvestMethod,
        environmentalData: {
          temperature: formData.temperature ? parseFloat(formData.temperature) : null,
          humidity: formData.humidity ? parseFloat(formData.humidity) : null,
          soilType: formData.soilType,
          weather: formData.weather,
        },
        certification: {
          isOrganic: formData.isOrganic,
          certification: formData.certification,
          expiryDate: formData.certification ? new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString() : null,
        },
        images: images.map(img => img.uri),
        notes: formData.notes,
        status: 'COLLECTED',
      };

      if (isConnected) {
        // Submit to blockchain
        await CollectionService.createCollectionEvent(collectionData);
        Alert.alert('Success', 'Collection event recorded successfully!');
      } else {
        // Save offline
        await DatabaseService.saveOfflineCollection(collectionData);
        Alert.alert(
          'Saved Offline',
          'Collection event saved offline. It will be synced when connection is available.',
          [{ text: 'OK' }]
        );
      }

      // Reset form
      setFormData({
        species: '',
        commonName: '',
        scientificName: '',
        quantity: '',
        unit: 'kg',
        qualityGrade: 'B',
        harvestMethod: 'cultivated',
        temperature: '',
        humidity: '',
        soilType: '',
        weather: '',
        isOrganic: false,
        certification: '',
        notes: '',
      });
      setImages([]);

    } catch (error) {
      console.error('Collection submission error:', error);
      Alert.alert('Error', 'Failed to record collection event. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={styles.container}>
      <Card style={styles.card}>
        <Card.Content>
          <Title>Collection Information</Title>
          
          {/* Species Selection */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Species *</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {speciesOptions.map((species) => (
                <TouchableOpacity
                  key={species}
                  style={[
                    styles.speciesButton,
                    formData.species === species && styles.speciesButtonSelected,
                  ]}
                  onPress={() => setFormData({ ...formData, species })}
                >
                  <Text
                    style={[
                      styles.speciesButtonText,
                      formData.species === species && styles.speciesButtonTextSelected,
                    ]}
                  >
                    {species}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>

          {/* Common Name */}
          <TextInput
            label="Common Name"
            value={formData.commonName}
            onChangeText={(text) => setFormData({ ...formData, commonName: text })}
            style={styles.input}
          />

          {/* Scientific Name */}
          <TextInput
            label="Scientific Name"
            value={formData.scientificName}
            onChangeText={(text) => setFormData({ ...formData, scientificName: text })}
            style={styles.input}
          />

          {/* Quantity and Unit */}
          <View style={styles.row}>
            <TextInput
              label="Quantity *"
              value={formData.quantity}
              onChangeText={(text) => setFormData({ ...formData, quantity: text })}
              keyboardType="numeric"
              style={[styles.input, { flex: 1, marginRight: 10 }]}
            />
            <View style={[styles.input, { flex: 1, marginLeft: 10 }]}>
              <Text style={styles.label}>Unit</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                {units.map((unit) => (
                  <TouchableOpacity
                    key={unit.value}
                    style={[
                      styles.unitButton,
                      formData.unit === unit.value && styles.unitButtonSelected,
                    ]}
                    onPress={() => setFormData({ ...formData, unit: unit.value })}
                  >
                    <Text
                      style={[
                        styles.unitButtonText,
                        formData.unit === unit.value && styles.unitButtonTextSelected,
                      ]}
                    >
                      {unit.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
          </View>

          {/* Quality Grade */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Quality Grade</Text>
            {qualityGrades.map((grade) => (
              <View key={grade.value} style={styles.radioGroup}>
                <RadioButton
                  value={grade.value}
                  status={formData.qualityGrade === grade.value ? 'checked' : 'unchecked'}
                  onPress={() => setFormData({ ...formData, qualityGrade: grade.value })}
                />
                <Text style={styles.radioLabel}>{grade.label}</Text>
              </View>
            ))}
          </View>

          {/* Harvest Method */}
          <View style={styles.inputGroup}>
            <Text style={styles.label}>Harvest Method</Text>
            {harvestMethods.map((method) => (
              <View key={method.value} style={styles.radioGroup}>
                <RadioButton
                  value={method.value}
                  status={formData.harvestMethod === method.value ? 'checked' : 'unchecked'}
                  onPress={() => setFormData({ ...formData, harvestMethod: method.value })}
                />
                <Text style={styles.radioLabel}>{method.label}</Text>
              </View>
            ))}
          </View>

          {/* Environmental Data */}
          <Title style={styles.sectionTitle}>Environmental Data</Title>
          
          <View style={styles.row}>
            <TextInput
              label="Temperature (°C)"
              value={formData.temperature}
              onChangeText={(text) => setFormData({ ...formData, temperature: text })}
              keyboardType="numeric"
              style={[styles.input, { flex: 1, marginRight: 10 }]}
            />
            <TextInput
              label="Humidity (%)"
              value={formData.humidity}
              onChangeText={(text) => setFormData({ ...formData, humidity: text })}
              keyboardType="numeric"
              style={[styles.input, { flex: 1, marginLeft: 10 }]}
            />
          </View>

          <TextInput
            label="Soil Type"
            value={formData.soilType}
            onChangeText={(text) => setFormData({ ...formData, soilType: text })}
            style={styles.input}
          />

          <TextInput
            label="Weather Conditions"
            value={formData.weather}
            onChangeText={(text) => setFormData({ ...formData, weather: text })}
            style={styles.input}
          />

          {/* Location */}
          <Title style={styles.sectionTitle}>Location</Title>
          {currentLocation ? (
            <Card style={styles.locationCard}>
              <Card.Content>
                <Text style={styles.locationText}>
                  Latitude: {currentLocation.latitude.toFixed(6)}
                </Text>
                <Text style={styles.locationText}>
                  Longitude: {currentLocation.longitude.toFixed(6)}
                </Text>
                <Text style={styles.locationText}>
                  Altitude: {currentLocation.altitude?.toFixed(2) || 'N/A'} m
                </Text>
                <Button
                  mode="outlined"
                  onPress={getCurrentLocation}
                  style={styles.refreshButton}
                >
                  Refresh Location
                </Button>
              </Card.Content>
            </Card>
          ) : (
            <Button
              mode="outlined"
              onPress={getCurrentLocation}
              style={styles.locationButton}
            >
              Get Current Location
            </Button>
          )}

          {/* Images */}
          <Title style={styles.sectionTitle}>Images</Title>
          <View style={styles.imageContainer}>
            {images.map((image, index) => (
              <View key={index} style={styles.imageWrapper}>
                <Image source={{ uri: image.uri }} style={styles.image} />
                <TouchableOpacity
                  style={styles.removeImageButton}
                  onPress={() => removeImage(index)}
                >
                  <Icon name="close" size={20} color="#FFFFFF" />
                </TouchableOpacity>
              </View>
            ))}
            <TouchableOpacity style={styles.addImageButton} onPress={handleImagePicker}>
              <Icon name="add" size={30} color="#2E7D32" />
              <Text style={styles.addImageText}>Add Image</Text>
            </TouchableOpacity>
          </View>

          {/* Notes */}
          <TextInput
            label="Notes"
            value={formData.notes}
            onChangeText={(text) => setFormData({ ...formData, notes: text })}
            multiline
            numberOfLines={3}
            style={styles.input}
          />

          {/* Submit Button */}
          <Button
            mode="contained"
            onPress={handleSubmit}
            loading={loading}
            disabled={loading || !formData.species || !formData.quantity || !currentLocation}
            style={styles.submitButton}
          >
            {isConnected ? 'Record Collection' : 'Save Offline'}
          </Button>

          {!isConnected && (
            <Text style={styles.offlineText}>
              You are offline. Data will be synced when connection is available.
            </Text>
          )}
        </Card.Content>
      </Card>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  card: {
    margin: 16,
    elevation: 4,
  },
  inputGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 16,
    fontWeight: 'bold',
    marginBottom: 8,
    color: '#333',
  },
  input: {
    marginBottom: 16,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  speciesButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    marginRight: 8,
    borderRadius: 20,
    backgroundColor: '#E8F5E8',
    borderWidth: 1,
    borderColor: '#C8E6C9',
  },
  speciesButtonSelected: {
    backgroundColor: '#2E7D32',
    borderColor: '#2E7D32',
  },
  speciesButtonText: {
    color: '#2E7D32',
    fontWeight: '500',
  },
  speciesButtonTextSelected: {
    color: '#FFFFFF',
  },
  unitButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginRight: 8,
    borderRadius: 15,
    backgroundColor: '#E8F5E8',
    borderWidth: 1,
    borderColor: '#C8E6C9',
  },
  unitButtonSelected: {
    backgroundColor: '#2E7D32',
    borderColor: '#2E7D32',
  },
  unitButtonText: {
    color: '#2E7D32',
    fontSize: 12,
    fontWeight: '500',
  },
  unitButtonTextSelected: {
    color: '#FFFFFF',
  },
  radioGroup: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  radioLabel: {
    marginLeft: 8,
    fontSize: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 16,
    marginBottom: 12,
    color: '#2E7D32',
  },
  locationCard: {
    backgroundColor: '#E8F5E8',
    marginBottom: 16,
  },
  locationText: {
    fontSize: 14,
    color: '#333',
    marginBottom: 4,
  },
  refreshButton: {
    marginTop: 8,
  },
  locationButton: {
    marginBottom: 16,
  },
  imageContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 16,
  },
  imageWrapper: {
    position: 'relative',
    marginRight: 8,
    marginBottom: 8,
  },
  image: {
    width: 80,
    height: 80,
    borderRadius: 8,
  },
  removeImageButton: {
    position: 'absolute',
    top: -5,
    right: -5,
    backgroundColor: '#F44336',
    borderRadius: 10,
    width: 20,
    height: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  addImageButton: {
    width: 80,
    height: 80,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#2E7D32',
    borderStyle: 'dashed',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
  },
  addImageText: {
    color: '#2E7D32',
    fontSize: 12,
    marginTop: 4,
  },
  submitButton: {
    marginTop: 16,
    paddingVertical: 8,
  },
  offlineText: {
    textAlign: 'center',
    color: '#FF9800',
    marginTop: 8,
    fontStyle: 'italic',
  },
});

export default CollectionScreen;






