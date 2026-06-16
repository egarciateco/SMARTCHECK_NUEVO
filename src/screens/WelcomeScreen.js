import React, { useState, useEffect } from 'react';
import { View, Image, StyleSheet, TouchableOpacity, Text, SafeAreaView, Alert } from 'react-native';

const API_URL = 'https://factor-stoning-curry.ngrok-free.dev';

const WelcomeScreen = ({ navigation }) => {
  const [progreso, setProgreso] = useState(0);
  const [apiReady, setApiReady] = useState(false);
  const [verificando, setVerificando] = useState(true);

  useEffect(() => {
    // 1. Verificar conexión a la API
    const verificarServidor = async () => {
      try {
        const response = await fetch(`${API_URL}/api/health`); // Endpoint de estado
        if (response.ok) setApiReady(true);
      } catch (error) {
        console.error("Servidor no disponible:", error);
      } finally {
        setVerificando(false);
      }
    };

    verificarServidor();

    // 2. Lógica de animación de la barra
    const intervalo = setInterval(() => {
      setProgreso(prev => {
        if (prev >= 100) {
          clearInterval(intervalo);
          return 100;
        }
        return prev + 2;
      });
    }, 60);

    return () => clearInterval(intervalo);
  }, []);

  const handleComenzar = () => {
    if (!apiReady) {
      Alert.alert("Error de Conexión", "El servidor no responde. Por favor, verifica tu conexión a internet.");
      return;
    }
    navigation.replace('Login');
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.contentContainer}>
        <View style={styles.imageContainer}>
          <Image 
            source={require('../../assets/splash.png')} 
            style={styles.backgroundImage} 
            resizeMode="contain" 
          />
        </View>
        
        <View style={styles.progressWrapper}>
          <View style={[styles.progressBar, { width: `${progreso}%` }]} />
        </View>
        <Text style={styles.loadingText}>
          {verificando ? "Verificando conexión..." : apiReady ? "Servidor listo" : "Error de conexión"}
        </Text>

        <View style={styles.footerContainer}>
          <Text style={styles.title}>SmartCheck</Text>
          <TouchableOpacity 
            style={[styles.button, (progreso < 100 || !apiReady) && { opacity: 0.5 }]} 
            onPress={handleComenzar}
            disabled={progreso < 100 || !apiReady}
            activeOpacity={0.8}
          >
            <Text style={styles.buttonText}>{!apiReady ? 'SIN CONEXIÓN' : 'COMENZAR'}</Text>
          </TouchableOpacity>
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#001f3f' },
  contentContainer: { flex: 1, justifyContent: 'space-between', alignItems: 'center', paddingVertical: 40 },
  imageContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', width: '100%' },
  backgroundImage: { width: '80%', height: '80%' },
  progressWrapper: { width: '80%', height: 6, backgroundColor: '#002a54', borderRadius: 3, marginBottom: 5 },
  progressBar: { height: '100%', backgroundColor: '#00ffcc', borderRadius: 3 },
  loadingText: { color: '#fff', fontSize: 12, marginBottom: 20 },
  footerContainer: { alignItems: 'center', width: '100%' },
  title: { fontSize: 40, fontWeight: 'bold', color: '#ffcc00', marginBottom: 40 },
  button: { 
    backgroundColor: '#00ffcc', 
    paddingHorizontal: 70, 
    paddingVertical: 18, 
    borderRadius: 30,
    elevation: 8 
  },
  buttonText: { fontSize: 18, fontWeight: 'bold', color: '#001f3f' },
});

export default WelcomeScreen;