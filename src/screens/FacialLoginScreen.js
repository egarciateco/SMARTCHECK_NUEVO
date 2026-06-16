import React, { useRef, useState } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, Alert, ActivityIndicator, Image, BackHandler, Dimensions } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { useNavigation, useRoute } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const API_URL = 'https://factor-stoning-curry.ngrok-free.dev';
const { height: SCREEN_HEIGHT } = Dimensions.get('window');

export default function FacialLoginScreen() {
  const navigation = useNavigation();
  const route = useRoute();
  const cameraRef = useRef(null);
  const [permission, requestPermission] = useCameraPermissions();
  const [loading, setLoading] = useState(false);
  const [countdown, setCountdown] = useState(0);

  const { tipoOperacion, datosRegistro } = route.params || { tipoOperacion: 'LOGIN', datosRegistro: {} };

  const subirImagenACloudinary = async (base64) => {
    const data = new FormData();
    data.append('file', `data:image/jpg;base64,${base64}`);
    data.append('upload_preset', 'smartcheck_preset');
    data.append('cloud_name', 'dkdvhes2i');

    const res = await fetch('https://api.cloudinary.com/v1_1/dkdvhes2i/image/upload', {
      method: 'POST',
      body: data
    });
    const file = await res.json();
    return file.secure_url;
  };

  const validarRostro = async () => {
    if (countdown > 0 || loading) return;

    if (!permission?.granted) {
      const status = await requestPermission();
      if (!status.granted) return Alert.alert("Error", "Permiso de cámara denegado");
    }

    for (let i = 3; i > 0; i--) {
      setCountdown(i);
      await new Promise(resolve => setTimeout(resolve, 1000));
    }
    setCountdown(0);

    if (cameraRef.current) {
      setLoading(true);
      try {
        const photo = await cameraRef.current.takePictureAsync({ 
          quality: 0.4, 
          width: 400, 
          base64: true 
        });

        let fotoUrl = "";
        if (tipoOperacion === 'REGISTER') {
            fotoUrl = await subirImagenACloudinary(photo.base64);
        }

        const payload = {
            tipoOperacion,
            fotoBase64: photo.base64,
            fotoUrl,
            ...datosRegistro
        };

        const response = await fetch(`${API_URL}/api/biometria`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });

        const data = await response.json();
        
        if (data.status === 'success') {
          if (tipoOperacion === 'REGISTER') {
            Alert.alert("Éxito", "Usuario registrado con éxito biométrico", [
              { text: "Continuar", onPress: () => navigation.navigate('Login') }
            ]);
          } else {
            await AsyncStorage.setItem('usuario_logueado', JSON.stringify(data));
            Alert.alert("Bienvenido", "Acceso autorizado", [
              { text: "Ingresar", onPress: () => navigation.reset({
                  index: 0,
                  routes: [{ name: 'Home', params: data }],
                })
              }
            ]);
          }
        } else {
          Alert.alert("Error de Acceso", data.mensaje || "No se pudo reconocer el rostro.");
        }
      } catch (error) {
        console.error(error);
        Alert.alert("Error", "Fallo de conexión con el motor de IA.");
      } finally {
        setLoading(false);
      }
    }
  };

  return (
    <View style={styles.container}>
      {/* 1. CONTENEDOR SUPERIOR */}
      <View style={styles.topSection}>
        <View style={styles.header}>
          <Image source={require('../../assets/logo.png')} style={styles.logo} />
          <Image source={require('../../assets/nombreapp.png')} style={styles.nombreApp} />
        </View>
        
        <Text style={styles.instruccion}>
          {tipoOperacion === 'REGISTER' ? "Captura inicial de rostro" : "Esfuercese en mirar al óvalo fijo"}
        </Text>

        <View style={styles.advertenciaContainer}>
          <Text style={styles.advertenciaText}>
            ⚠️ IMPORTANTE: Si usás anteojos, retíralos para que la IA capte correctamente tus rasgos.
          </Text>
        </View>
      </View>
      
      {/* 2. CONTENEDOR CENTRAL (Cámara + Botón integrados y centrados) */}
      <View style={styles.centerSection}>
        <View style={styles.cameraContainer}>
          <CameraView style={styles.camera} facing="front" ref={cameraRef}>
            <View style={styles.overlay}>
                {countdown > 0 && <Text style={styles.timerText}>{countdown}</Text>}
                <View style={styles.faceOval} />
            </View>
          </CameraView>
        </View>

        <View style={styles.statusArea}>
          {loading ? (
            <View style={{alignItems: 'center'}}>
              <ActivityIndicator size="large" color="#00ffcc" />
              <Text style={styles.loadingText}>Escaneando facciones con IA...</Text>
            </View>
          ) : (
            <TouchableOpacity style={styles.btnCaptura} onPress={validarRostro}>
              <Text style={styles.btnText}>
                {tipoOperacion === 'REGISTER' ? "REGISTRAR ROSTRO" : "ESCANEAR E INGRESAR"}
              </Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      {/* 3. CONTENEDOR INFERIOR */}
      <View style={styles.footerArea}>
        <TouchableOpacity onPress={() => navigation.goBack()}><Image source={require('../../assets/volver.png')} style={styles.navIcon} /></TouchableOpacity>
        <TouchableOpacity onPress={() => BackHandler.exitApp()}><Image source={require('../../assets/salir.png')} style={styles.navIcon} /></TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#001f3f', justifyContent: 'space-between' },
  
  // Agrupación superior compacta
  topSection: { marginTop: SCREEN_HEIGHT * 0.04 },
  header: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', marginBottom: 5 },
  logo: { width: 70, height: 70, resizeMode: 'contain' },
  nombreApp: { width: 180, height: 50, resizeMode: 'contain', marginLeft: 10 },
  instruccion: { color: '#fff', textAlign: 'center', fontSize: 15, marginBottom: 8, paddingHorizontal: 20, fontWeight: 'bold' },
  advertenciaContainer: { backgroundColor: '#ffebe6', padding: 8, borderRadius: 10, marginHorizontal: 30, marginBottom: 5, borderWidth: 1, borderColor: '#ffc1b3' },
  advertenciaText: { color: '#d9381e', textAlign: 'center', fontSize: 12, fontWeight: 'bold', lineHeight: 16 },
  
  // Agrupación central que empuja la cámara y el botón para que queden cómodos
  centerSection: { justifyContent: 'center', alignItems: 'center', flex: 1, verticalAlign: 'middle' },
  cameraContainer: { height: 340, width: '90%', borderRadius: 20, overflow: 'hidden', shadowColor: '#000', shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.3, shadowRadius: 4.65, elevation: 8 },
  camera: { flex: 1 },
  overlay: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: 'transparent' },
  
  // El óvalo grande que necesitabas (240x310) adaptado a la nueva proporción
  faceOval: { width: 240, height: 310, borderRadius: 120, borderWidth: 3, borderColor: '#00ffcc', borderStyle: 'dashed' },
  
  timerText: { fontSize: 80, color: '#fff', fontWeight: 'bold', position: 'absolute', zIndex: 10 },
  
  // El área del botón ahora tiene una separación controlada respecto a la cámara
  statusArea: { marginTop: 15, width: '100%', alignItems: 'center', justifyContent: 'center' },
  btnCaptura: { backgroundColor: '#00ffcc', paddingVertical: 14, paddingHorizontal: 35, borderRadius: 25, shadowColor: '#00ffcc', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.4, shadowRadius: 3.84, elevation: 5 },
  btnText: { fontWeight: 'bold', fontSize: 14, color: '#001f3f', letterSpacing: 0.5 },
  loadingText: { color: '#00ffcc', marginTop: 8, fontWeight: 'bold' },
  
  // Footer fijo abajo sin encimarse
  footerArea: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 40, marginBottom: 25, paddingTop: 10 },
  navIcon: { width: 45, height: 45, resizeMode: 'contain' }
});