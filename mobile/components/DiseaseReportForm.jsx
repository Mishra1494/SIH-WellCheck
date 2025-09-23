import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import * as Location from 'expo-location';
import { diseaseReportStyles } from '../assets/styles/disease-report.styles';
import { COLORS } from '../constants/colors';
import SafeScreen from '../components/SafeScreen';
import { useUser } from '@clerk/clerk-expo';
import { addPatientData } from '../actions/diseaseReportActions';


const DiseaseReportForm = () => {
  // Form state
  const [formData, setFormData] = useState({
    patientName: '',
    ageGroup: '',
    location: null,
    symptoms: [],
    onsetDate: null,
    severity: '',
    description: '',
    waterSource: '',
  });

  const [loading, setLoading] = useState(false);
  const [locationLoading, setLocationLoading] = useState(false);

  const { user, isLoaded } = useUser();

  // Handle loading state
  if (!isLoaded) {
    return (
      <SafeScreen>
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 }}>
          <Text style={{ fontSize: 16, color: COLORS.text, textAlign: 'center' }}>Loading...</Text>
        </View>
      </SafeScreen>
    );
  }

  // Handle case where user is not available
  if (!user) {
    return (
      <SafeScreen>
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 }}>
          <Text style={{ fontSize: 16, color: COLORS.primary, textAlign: 'center', fontWeight: '500' }}>Authentication required</Text>
        </View>
      </SafeScreen>
    );
  }

  // Get user information
  const userId = user.id;
  const userName = `${user.firstName || ''} ${user.lastName || ''}`.trim() 
                  || user.emailAddresses[0]?.emailAddress 
                  || 'Unknown User';

  // Options for form fields
  const ageGroups = [
    { label: '0-5 years', value: '0-5' },
    { label: '6-17 years', value: '6-17' },
    { label: '18-60 years', value: '18-60' },
    { label: '60+ years', value: '60+' },
  ];

  const symptoms = [
    { label: 'Fever', value: 'fever' },
    { label: 'Cough', value: 'cough' },
    { label: 'Shortness of breath', value: 'shortness_breath' },
    { label: 'Fatigue', value: 'fatigue' },
    { label: 'Headache', value: 'headache' },
    { label: 'Body aches', value: 'body_aches' },
    { label: 'Sore throat', value: 'sore_throat' },
    { label: 'Nausea/Vomiting', value: 'nausea_vomiting' },
    { label: 'Diarrhea', value: 'diarrhea' },
    { label: 'Skin rash', value: 'skin_rash' },
    { label: 'Loss of taste/smell', value: 'loss_taste_smell' },
    { label: 'Joint pain', value: 'joint_pain' },
  ];

  const severityLevels = [
    { label: 'Mild', value: 'mild' },
    { label: 'Moderate', value: 'moderate' },
    { label: 'Severe', value: 'severe' },
    { label: 'Critical', value: 'critical' },
  ];

  const waterSources = [
    { label: 'Tap water', value: 'tap_water' },
    { label: 'Well water', value: 'well_water' },
    { label: 'Bore well', value: 'bore_well' },
    { label: 'River/Stream', value: 'river_stream' },
    { label: 'Pond/Lake', value: 'pond_lake' },
    { label: 'Bottled water', value: 'bottled_water' },
    { label: 'Tanker water', value: 'tanker_water' },
    { label: 'Other', value: 'other' },
  ];

  // Generate timestamp on component mount
  useEffect(() => {
    const timestamp = new Date().toISOString();
    setFormData(prev => ({
      ...prev,
      timestamp,
    }));
  }, []);

  // Handle location capture
  const captureLocation = async () => {
    setLocationLoading(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Permission Denied', 'Location permission is required to capture GPS coordinates.');
        return;
      }

      const location = await Location.getCurrentPositionAsync({});
      setFormData(prev => ({
        ...prev,
        location: {
          latitude: location.coords.latitude,
          longitude: location.coords.longitude,
          accuracy: location.coords.accuracy,
        },
      }));
      Alert.alert('Success', 'Location captured successfully!');
    } catch (error) {
      Alert.alert('Error', 'Failed to capture location. Please try again.');
      console.error('Location error:', error);
    } finally {
      setLocationLoading(false);
    }
  };

  // Handle radio button selection
  const handleRadioSelect = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value,
    }));
  };

  // Handle checkbox selection
  const handleSymptomToggle = (symptomValue) => {
    setFormData(prev => ({
      ...prev,
      symptoms: prev.symptoms.includes(symptomValue)
        ? prev.symptoms.filter(s => s !== symptomValue)
        : [...prev.symptoms, symptomValue],
    }));
  };

  // Handle date selection (simplified for now)
  const handleDateSelect = () => {
    const today = new Date();
    setFormData(prev => ({
      ...prev,
      onsetDate: today.toISOString().split('T')[0],
    }));
  };

  // Form validation
  const validateForm = () => {
    if (!formData.patientName.trim()) {
      Alert.alert('Validation Error', 'Please enter patient name');
      return false;
    }
    if (!formData.ageGroup) {
      Alert.alert('Validation Error', 'Please select age group');
      return false;
    }
    if (!formData.location) {
      Alert.alert('Validation Error', 'Please capture GPS location');
      return false;
    }
    if (formData.symptoms.length === 0) {
      Alert.alert('Validation Error', 'Please select at least one symptom');
      return false;
    }
    if (!formData.onsetDate) {
      Alert.alert('Validation Error', 'Please select symptom onset date');
      return false;
    }
    if (!formData.severity) {
      Alert.alert('Validation Error', 'Please select symptom severity');
      return false;
    }
    if (!formData.waterSource) {
      Alert.alert('Validation Error', 'Please select drinking water source');
      return false;
    }
    return true;
  };

  // Handle form submission
  const handleSubmit = async () => {
    if (!validateForm()) return;

    setLoading(true);
    try {
      // Prepare complete report data with user information
      const reportData = {
        // Patient information
        patientName: formData.patientName,
        ageGroup: formData.ageGroup,
        
        // Location data
        latitude: formData.location.latitude,
        longitude: formData.location.longitude,
        locationAccuracy: formData.location.accuracy,
        
        // Medical information
        symptoms: formData.symptoms,
        onsetDate: formData.onsetDate,
        severity: formData.severity,
        description: formData.description,
        waterSource: formData.waterSource,
        
        // ASHA worker information (from Clerk)
        reportedBy: userId,
        reportedByName: userName,
        
        // Metadata
        timestamp: new Date().toISOString(),
      };

      console.log('Disease Report Data:', reportData);
      console.log('Reported by ASHA Worker:', userName, '(ID:', userId, ')');
      
      // Submit to backend using the action
      const result = await addPatientData(reportData);
      
      if (result.success) {
        Alert.alert(
          'Success', 
          `Disease report submitted successfully!\n\nReported by: ${userName}`, 
          [
            {
              text: 'OK',
              onPress: () => {
                // Reset form
                setFormData({
                  patientName: '',
                  ageGroup: '',
                  location: null,
                  symptoms: [],
                  onsetDate: null,
                  severity: '',
                  description: '',
                  waterSource: '',
                  timestamp: new Date().toISOString(),
                });
              },
            },
          ]
        );
      } else {
        throw new Error('Failed to submit report');
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to submit report. Please try again.');
      console.error('Submit error:', error);
    } finally {
      setLoading(false);
    }
  };

  const renderRadioGroup = (options, selectedValue, onSelect, fieldName) => (
    <View style={diseaseReportStyles.radioGroup}>
      {options.map((option) => (
        <TouchableOpacity
          key={option.value}
          style={[
            diseaseReportStyles.radioOption,
            selectedValue === option.value && diseaseReportStyles.radioOptionSelected,
          ]}
          onPress={() => onSelect(fieldName, option.value)}
        >
          <View
            style={[
              diseaseReportStyles.radioCircle,
              selectedValue === option.value && diseaseReportStyles.radioCircleSelected,
            ]}
          >
            {selectedValue === option.value && (
              <View style={diseaseReportStyles.radioInner} />
            )}
          </View>
          <Text
            style={[
              diseaseReportStyles.radioText,
              selectedValue === option.value && diseaseReportStyles.radioTextSelected,
            ]}
          >
            {option.label}
          </Text>
        </TouchableOpacity>
      ))}
    </View>
  );

  const renderCheckboxGroup = (options, selectedValues, onToggle) => (
    <View style={diseaseReportStyles.checkboxGroup}>
      {options.map((option) => {
        const isSelected = selectedValues.includes(option.value);
        return (
          <TouchableOpacity
            key={option.value}
            style={[
              diseaseReportStyles.checkboxOption,
              isSelected && diseaseReportStyles.checkboxOptionSelected,
            ]}
            onPress={() => onToggle(option.value)}
          >
            <View
              style={[
                diseaseReportStyles.checkbox,
                isSelected && diseaseReportStyles.checkboxSelected,
              ]}
            >
              {isSelected && (
                <Ionicons name="checkmark" size={14} color={COLORS.white} />
              )}
            </View>
            <Text
              style={[
                diseaseReportStyles.checkboxText,
                isSelected && diseaseReportStyles.checkboxTextSelected,
              ]}
            >
              {option.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );

  return (
    <SafeScreen>
      <ScrollView style={diseaseReportStyles.scrollContent}>
        <Text style={diseaseReportStyles.title}>Disease Report Form</Text>
        
        {/* ASHA Worker Info Display */}
        <View style={{
          backgroundColor: COLORS.card,
          padding: 12,
          marginHorizontal: 0,
          marginBottom: 16,
          borderRadius: 8,
          borderLeftWidth: 4,
          borderLeftColor: COLORS.primary,
        }}>
          <Text style={{
            fontSize: 14,
            color: COLORS.textLight,
            fontWeight: '500',
          }}>
            Reported by: {userName}
          </Text>
        </View>

        {/* Patient Information */}
        <View style={diseaseReportStyles.section}>
          <Text style={diseaseReportStyles.sectionTitle}>Patient Information</Text>
          
          <View style={diseaseReportStyles.inputContainer}>
            <Text style={diseaseReportStyles.label}>
              Patient Name <Text style={diseaseReportStyles.required}>*</Text>
            </Text>
            <TextInput
              style={diseaseReportStyles.textInput}
              placeholder="Enter patient's full name"
              value={formData.patientName}
              onChangeText={(text) => setFormData(prev => ({ ...prev, patientName: text }))}
            />
          </View>
        </View>

        {/* Age Group */}
        <View style={diseaseReportStyles.section}>
          <Text style={diseaseReportStyles.sectionTitle}>
            Patient Age Group <Text style={diseaseReportStyles.required}>*</Text>
          </Text>
          {renderRadioGroup(ageGroups, formData.ageGroup, handleRadioSelect, 'ageGroup')}
        </View>

        {/* Location */}
        <View style={diseaseReportStyles.section}>
          <Text style={diseaseReportStyles.sectionTitle}>
            Location (GPS) <Text style={diseaseReportStyles.required}>*</Text>
          </Text>
          <View style={diseaseReportStyles.locationContainer}>
            <TouchableOpacity
              style={diseaseReportStyles.locationButton}
              onPress={captureLocation}
              disabled={locationLoading}
            >
              <Text style={diseaseReportStyles.locationButtonText}>
                {locationLoading ? 'Capturing...' : 'Capture Current Location'}
              </Text>
            </TouchableOpacity>
            {formData.location && (
              <Text style={diseaseReportStyles.locationText}>
                Lat: {formData.location.latitude.toFixed(6)}, 
                Lng: {formData.location.longitude.toFixed(6)}
              </Text>
            )}
          </View>
        </View>

        {/* Symptoms */}
        <View style={diseaseReportStyles.section}>
          <Text style={diseaseReportStyles.sectionTitle}>
            Symptoms <Text style={diseaseReportStyles.required}>*</Text>
          </Text>
          {renderCheckboxGroup(symptoms, formData.symptoms, handleSymptomToggle)}
        </View>

        {/* Onset Date */}
        <View style={diseaseReportStyles.section}>
          <Text style={diseaseReportStyles.sectionTitle}>
            Symptom Onset Date <Text style={diseaseReportStyles.required}>*</Text>
          </Text>
          <TouchableOpacity style={diseaseReportStyles.dateContainer} onPress={handleDateSelect}>
            <Text
              style={[
                diseaseReportStyles.dateText,
                !formData.onsetDate && diseaseReportStyles.datePlaceholder,
              ]}
            >
              {formData.onsetDate || 'Select onset date'}
            </Text>
            <Ionicons name="calendar" size={20} color={COLORS.primary} />
          </TouchableOpacity>
        </View>

        {/* Severity */}
        <View style={diseaseReportStyles.section}>
          <Text style={diseaseReportStyles.sectionTitle}>
            Symptom Severity <Text style={diseaseReportStyles.required}>*</Text>
          </Text>
          {renderRadioGroup(severityLevels, formData.severity, handleRadioSelect, 'severity')}
        </View>

        {/* Description */}
        <View style={diseaseReportStyles.section}>
          <Text style={diseaseReportStyles.sectionTitle}>Free-text Symptom Description</Text>
          <TextInput
            style={[diseaseReportStyles.textInput, diseaseReportStyles.textArea]}
            placeholder="Describe symptoms in detail..."
            value={formData.description}
            onChangeText={(text) => setFormData(prev => ({ ...prev, description: text }))}
            multiline
            numberOfLines={4}
          />
        </View>

        {/* Water Source */}
        <View style={diseaseReportStyles.section}>
          <Text style={diseaseReportStyles.sectionTitle}>
            Drinking Water Source <Text style={diseaseReportStyles.required}>*</Text>
          </Text>
          {renderRadioGroup(waterSources, formData.waterSource, handleRadioSelect, 'waterSource')}
        </View>

        {/* Submit Button */}
        <TouchableOpacity
          style={[
            diseaseReportStyles.submitButton,
            loading && diseaseReportStyles.submitButtonDisabled,
          ]}
          onPress={handleSubmit}
          disabled={loading}
        >
          <Text style={diseaseReportStyles.submitButtonText}>
            {loading ? 'Submitting...' : 'Submit Disease Report'}
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeScreen>
  );
};

export default DiseaseReportForm;