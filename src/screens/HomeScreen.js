import React, { useEffect } from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity, BackHandler } from 'react-native';
import { useRoute } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function HomeScreen({ navigation }) {
  const route = useRoute();
  const params = route.params || {};
  
  const { nombre, apellido, email, sexo, fotoUrl, latitud, longitud, _id, id } = params;
  const nombreFinal = nombre || params.nombreUsuario || "Usuario";
  const userIdDeParams = _id || id;

  const API_URL = 'https://factor-stoning-curry.ngrok-free.dev'; 

  useEffect(() => {
    const registrarVisitaFederal = async () => {
      // 1. Verificación de sesión
      const infoLocal = await AsyncStorage.getItem('usuario_logueado');
      if (!infoLocal) {
        navigation.replace('Login');
        return;
      }

      // 2. Extracción segura del ID
      let userIdFinal = userIdDeParams;
      if (!userIdFinal) {
        try {
          const user = JSON.parse(infoLocal);
          userIdFinal = user._id || user.id;
        } catch (e) {
          console.log("Error leyendo AsyncStorage:", e);
        }
      }

      // 3. Registro de telemetría al servidor
      if (userIdFinal) {
        try {
          const respuesta = await fetch(`${API_URL}/api/usuarios/registrar-visita`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ userId: userIdFinal })
          });
          
          const resultado = await respuesta.json();
          console.log(`[Telemetría] Registro exitoso para: ${userIdFinal}`, resultado);
        } catch (error) {
          console.log('[Telemetría Error] No se pudo sincronizar:', error.message);
        }
      }
    };

    registrarVisitaFederal();
    // Dependencia vacía para ejecutar solo al montar el componente (iniciativa de visita)
  }, []);

  return (
    <View style={styles.container}>
      {/* HEADER SIMPLE DE BIENVENIDA */}
      <View style={styles.header}>
        <Image source={require('../../assets/logo.png')} style={styles.logoGrande} />
        <Image source={require('../../assets/nombreapp.png')} style={styles.nombreAppGrande} />
        {fotoUrl ? (
          <Image source={{ uri: fotoUrl }} style={styles.userAvatar} />
        ) : (
          <Ionicons name="person-circle" size={50} color="#fff" />
        )}
      </View>

      {/* BARRA DE BIENVENIDA */}
      <View style={styles.blackBar}>
        <Text style={styles.welcomeText}>
          ¡BIENVENID@, {nombreFinal.toUpperCase()}!
        </Text>
      </View>

      {/* CUERPO CENTRAL CON LAS 3 IMÁGENES DENTRO DE RECUADROS ESTILIZADOS */}
      <View style={styles.menuGrid}>
        
        {/* 1. RECUADRO PERFIL */}
        <TouchableOpacity 
          style={styles.menuBox}
          onPress={() => navigation.navigate('Perfil', { nombre: nombreFinal, apellido, email, sexo, fotoUrl, latitud, longitud, _id: userIdDeParams })}
        >
          <Image source={require('../../assets/perfil.png')} style={styles.btnImg} />
          <Text style={styles.btnLabel}>Mi Perfil</Text>
        </TouchableOpacity>

        {/* 2. RECUADRO LUPA / BUSCAR PRODUCTOS */}
        <TouchableOpacity 
          style={styles.menuBox}
          onPress={() => navigation.navigate('Busqueda', { nombreUsuario: nombreFinal, fotoUrl, latitud, longitud })}
        >
          <Image source={require('../../assets/lupa.png')} style={styles.btnImg} />
          <Text style={styles.btnLabel}>Buscar Productos</Text>
        </TouchableOpacity>

        {/* 3. RECUADRO ADMINISTRADOR */}
        <TouchableOpacity 
          style={styles.menuBox} 
          onPress={() => navigation.navigate('AdminPanel')}
        >
          <Image source={require('../../assets/admin.png')} style={styles.btnImg} />
          <Text style={styles.btnLabel}>Panel Admin</Text>
        </TouchableOpacity>

      </View>

      {/* PIE DE PÁGINA: ÍCONOS VOLVER Y SALIR */}
      <View style={styles.footerArea}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Image source={require('../../assets/volver.png')} style={styles.navIcon} />
        </TouchableOpacity>
        
        <TouchableOpacity onPress={() => BackHandler.exitApp()}>
          <Image source={require('../../assets/salir.png')} style={styles.navIcon} />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#001f3f' },
  header: { flexDirection: 'row', justifyContent: 'space-between', padding: 20, paddingTop: 40, alignItems: 'center' },
  logoGrande: { width: 80, height: 80, resizeMode: 'contain' },
  nombreAppGrande: { width: 150, height: 60, resizeMode: 'contain' },
  userAvatar: { width: 50, height: 50, borderRadius: 25 },
  blackBar: { backgroundColor: '#000', padding: 10, marginBottom: 20 },
  welcomeText: { color: '#fff', textAlign: 'center', fontWeight: 'bold', fontSize: 16 },
  menuGrid: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 30, gap: 20 },
  menuBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#002a54',
    width: '100%',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#003b75',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
  },
  btnImg: { width: 45, height: 45, resizeMode: 'contain' },
  btnLabel: { color: '#fff', marginLeft: 15, fontWeight: '600', fontSize: 15 },
  footerArea: { flexDirection: 'row', justifyContent: 'space-between', paddingHorizontal: 40, paddingBottom: 30 },
  navIcon: { width: 50, height: 50, resizeMode: 'contain' }
});