import React, { useState, useRef, useEffect } from 'react';
import { StyleSheet, Text, View, TextInput, TouchableOpacity, Image, ScrollView, BackHandler, KeyboardAvoidingView, Platform, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { Picker } from '@react-native-picker/picker';
import * as Location from 'expo-location';

export default function RegisterScreen() {
  const navigation = useNavigation();
  const mesRef = useRef();
  const anioRef = useRef();
  
  const [form, setForm] = useState({ 
    nombre: '', apellido: '', email: '', password: '', confirmPassword: '', sexo: '', dia: '', mes: '', anio: '', latitud: null, longitud: null 
  });
  
  const [showPass, setShowPass] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    (async () => {
      let { status } = await Location.requestForegroundPermissionsAsync();
      if (status === 'granted') {
        let loc = await Location.getCurrentPositionAsync({});
        setForm(prev => ({ ...prev, latitud: loc.coords.latitude, longitud: loc.coords.longitude }));
      }
    })();
  }, []);

  const handleInputChange = (field, value) => setForm(prev => ({ ...prev, [field]: value }));

  const handleDateChange = (field, value) => {
    const numericValue = value.replace(/[^0-9]/g, '');
    setForm(prev => ({ ...prev, [field]: numericValue }));
    if (field === 'dia' && numericValue.length === 2) mesRef.current.focus();
    if (field === 'mes' && numericValue.length === 2) anioRef.current.focus();
  };

  const camposBasicosCompletos = form.nombre && form.apellido && form.email && form.sexo && form.dia.length === 2 && form.mes.length === 2 && form.anio.length === 4;
  const escribiendoPassword = form.password.length > 0;

  const iniciarRegistroFacial = () => {
    if (isSubmitting) return;
    
    // Validación de contraseñas si el usuario optó por ponerlas
    if (escribiendoPassword && form.password !== form.confirmPassword) {
      Alert.alert("Error", "Las contraseñas no coinciden.");
      return;
    }

    setIsSubmitting(true);
    const datosFinales = { ...form, fechaNacimiento: `${form.dia}-${form.mes}-${form.anio}` };

    navigation.navigate('Camera', { 
      tipoOperacion: 'REGISTER', 
      datosRegistro: datosFinales 
    });
    setTimeout(() => setIsSubmitting(false), 1000);
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.container}>
      <View style={styles.header}>
        <Image source={require('../../assets/logo.png')} style={styles.logo} />
        <Image source={require('../../assets/nombreapp.png')} style={styles.nombreApp} />
      </View>
      <View style={styles.blackBar}><Text style={styles.titleText}>REGISTRO DE USUARIO</Text></View>

      <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
        <View style={styles.inputContainer}>
          <Text style={styles.emoji}>👤</Text>
          <TextInput style={styles.input} placeholder="Nombre" value={form.nombre} onChangeText={(v) => handleInputChange('nombre', v)} />
        </View>
        <View style={styles.inputContainer}>
          <Text style={styles.emoji}>👤</Text>
          <TextInput style={styles.input} placeholder="Apellido" value={form.apellido} onChangeText={(v) => handleInputChange('apellido', v)} />
        </View>
        <View style={styles.inputContainer}>
          <Text style={styles.emoji}>📧</Text>
          <TextInput style={styles.input} placeholder="Email" value={form.email} keyboardType="email-address" autoCapitalize="none" onChangeText={(v) => handleInputChange('email', v)} />
        </View>

        <View style={styles.inputContainer}>
          <Text style={styles.emoji}>📅</Text>
          <TextInput style={styles.dateInput} placeholder="DD" maxLength={2} keyboardType="numeric" value={form.dia} onChangeText={(v) => handleDateChange('dia', v)} />
          <Text style={styles.separator}>-</Text>
          <TextInput ref={mesRef} style={styles.dateInput} placeholder="MM" maxLength={2} keyboardType="numeric" value={form.mes} onChangeText={(v) => handleDateChange('mes', v)} />
          <Text style={styles.separator}>-</Text>
          <TextInput ref={anioRef} style={styles.dateInput} placeholder="AAAA" maxLength={4} keyboardType="numeric" value={form.anio} onChangeText={(v) => handleDateChange('anio', v)} />
        </View>
        
        <View style={styles.pickerContainer}>
            <Text style={styles.emoji}>🚻</Text>
            <Picker selectedValue={form.sexo} onValueChange={(v) => handleInputChange('sexo', v)} style={styles.picker}>
                <Picker.Item label="Seleccionar sexo..." value="" />
                <Picker.Item label="Masculino" value="M" />
                <Picker.Item label="Femenino" value="F" />
                <Picker.Item label="Otro" value="O" />
            </Picker>
        </View>

        {camposBasicosCompletos && (
            <View style={styles.seccionDesplegable}>
                <View style={styles.inputContainer}>
                    <Text style={styles.emoji}>🔒</Text>
                    <TextInput style={styles.input} placeholder="Contraseña (opcional)" value={form.password} secureTextEntry={!showPass} onChangeText={(v) => handleInputChange('password', v)} />
                    <TouchableOpacity onPress={() => setShowPass(!showPass)}><Ionicons name={showPass ? "eye-off" : "eye"} size={20} color="#001f3f" /></TouchableOpacity>
                </View>
                {escribiendoPassword && (
                    <View style={styles.inputContainer}>
                        <Text style={styles.emoji}>🔑</Text>
                        <TextInput style={styles.input} placeholder="Confirmar contraseña" value={form.confirmPassword} secureTextEntry={!showConfirm} onChangeText={(v) => handleInputChange('confirmPassword', v)} />
                        <TouchableOpacity onPress={() => setShowConfirm(!showConfirm)}><Ionicons name={showConfirm ? "eye-off" : "eye"} size={20} color="#001f3f" /></TouchableOpacity>
                    </View>
                )}

                {/* TEXTO INFORMATIVO DE ANTEOJOS PREVIO AL REGISTRO */}
                <View style={styles.avisoRegistroContainer}>
                  <Text style={styles.avisoRegistroText}>
                    💡 Recordá quitarte los anteojos antes de escanear tu rostro para evitar fallas en la IA.
                  </Text>
                </View>

                <TouchableOpacity onPress={iniciarRegistroFacial} style={[styles.btnBiometriaContainer, isSubmitting && { opacity: 0.5 }]} disabled={isSubmitting}>
                    <Image source={require('../../assets/btn_biometria_facial.png')} style={styles.btnBiometria} />
                </TouchableOpacity>
            </View>
        )}
      </ScrollView>

      <View style={styles.footerArea}>
        <TouchableOpacity onPress={() => navigation.goBack()}><Image source={require('../../assets/volver.png')} style={styles.navIcon} /></TouchableOpacity>
        <TouchableOpacity onPress={() => BackHandler.exitApp()}><Image source={require('../../assets/salir.png')} style={styles.navIcon} /></TouchableOpacity>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#001f3f' },
  header: { padding: 15, flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  logo: { width: 60, height: 60, resizeMode: 'contain' },
  nombreApp: { width: 140, height: 40, resizeMode: 'contain', marginLeft: 10 },
  blackBar: { backgroundColor: '#000', padding: 10, alignItems: 'center' },
  titleText: { color: '#fff', fontSize: 16, fontWeight: 'bold' },
  scrollContent: { padding: 15, paddingBottom: 30 },
  inputContainer: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', paddingHorizontal: 10, borderRadius: 5, marginBottom: 10, height: 50 },
  dateInput: { width: 50, textAlign: 'center', fontSize: 14 },
  separator: { fontSize: 18, color: '#666', fontWeight: 'bold', marginHorizontal: 2 },
  pickerContainer: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#fff', borderRadius: 5, marginBottom: 10, height: 50, paddingHorizontal: 10 },
  emoji: { fontSize: 20, marginRight: 10 },
  input: { flex: 1, fontSize: 14 },
  picker: { flex: 1 },
  
  // Contenedor interno de la sección desplegable
  seccionDesplegable: { marginTop: 5 },
  
  // Estilo del nuevo recordatorio en el Formulario
  avisoRegistroContainer: { backgroundColor: '#e6f7ff', padding: 10, borderRadius: 8, marginHorizontal: 10, marginBottom: 10, borderWidth: 1, borderColor: '#bae7ff' },
  avisoRegistroText: { color: '#0050b3', textAlign: 'center', fontSize: 13, fontWeight: '600', lineHeight: 18 },
  
  btnBiometriaContainer: { alignItems: 'center', marginTop: 5 },
  btnBiometria: { width: 240, height: 80, resizeMode: 'contain' },
  footerArea: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 40, paddingBottom: 20, marginTop: 'auto' },
  navIcon: { width: 45, height: 45, resizeMode: 'contain' }
});