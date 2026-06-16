import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity, ScrollView, Alert, BackHandler, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';

// CORREGIDO: URL fija de ngrok
const API_URL = 'https://factor-stoning-curry.ngrok-free.dev';

export default function AdminPanelScreen({ navigation }) {
  const [autenticado, setAutenticado] = useState(false);
  const [pinIngresado, setPinIngresado] = useState('');
  const [loading, setLoading] = useState(false);
  const [dataAdmin, setDataAdmin] = useState({ totalUsuarios: 0, totalVisitas: 0, usuarios: [] });

  const cargarTelemetriaMovil = async () => {
    setLoading(true);
    try {
      const respuesta = await fetch(`${API_URL}/api/admin/usuarios`);
      const datos = await respuesta.json();
      if (datos.status !== 'error') {
        setDataAdmin(datos);
      } else {
        Alert.alert("Error", "No se pudieron obtener datos del servidor");
      }
    } catch (e) { 
      Alert.alert("Error", "No se pudo conectar con el servidor: " + e.message); 
    }
    setLoading(false);
  };

  useFocusEffect(useCallback(() => { 
    if (autenticado) cargarTelemetriaMovil(); 
  }, [autenticado]));

  const presionarTecla = (v) => {
    if (pinIngresado.length >= 5) return;
    const nuevoPin = pinIngresado + v;
    setPinIngresado(nuevoPin);
    if (nuevoPin === '00192') { 
      setAutenticado(true); 
      setPinIngresado(''); 
    }
    else if (nuevoPin.length === 5) { 
      Alert.alert("Acceso Denegado", "PIN incorrecto"); 
      setPinIngresado(''); 
    }
  };

  if (!autenticado) {
    return (
      <View style={styles.atmContainer}>
        <Image source={require('../../assets/logo.png')} style={styles.logoGrande} />
        <View style={styles.atmCard}>
          <Ionicons name="lock-closed" size={75} color="#ffcc00" style={{ marginBottom: 15 }} />
          <Text style={styles.atmTitle}>CLAVE ADMINISTRADOR</Text>
          <Text style={styles.atmDisplay}>{ '• '.repeat(pinIngresado.length) + '_ '.repeat(5 - pinIngresado.length) }</Text>
          <View style={styles.keyboardGrid}>
            {[1,2,3,4,5,6,7,8,9].map(n => <TouchableOpacity key={n} style={styles.keyButton} onPress={() => presionarTecla(n.toString())}><Text style={styles.keyText}>{n}</Text></TouchableOpacity>)}
            <TouchableOpacity style={styles.keyButton} onPress={() => presionarTecla('0')}><Text style={styles.keyText}>0</Text></TouchableOpacity>
            <TouchableOpacity style={styles.clearKey} onPress={() => setPinIngresado(pinIngresado.slice(0, -1))}><Text style={styles.keyTextBtn}>⌫</Text></TouchableOpacity>
          </View>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.mainContainer}>
      <View style={styles.header}>
        <Image source={require('../../assets/logo.png')} style={styles.logoPanel} />
        <Image source={require('../../assets/nombreapp.png')} style={styles.nombreAppPanel} />
      </View>
      <Text style={styles.panelTitle}>PANEL DE CONTROL ANALÍTICO</Text>
      <View style={styles.cardsRow}>
        <View style={styles.cardInfo}><Text style={styles.cardLabel}>USUARIOS</Text><Text style={styles.cardValue}>{dataAdmin.totalUsuarios}</Text></View>
        <View style={[styles.cardInfo, styles.cardVisitas]}><Text style={styles.cardLabel}>VISITAS TOTALES</Text><Text style={[styles.cardValue, { color: '#00ffcc' }]}>{dataAdmin.totalVisitas}</Text></View>
      </View>
      {loading ? <ActivityIndicator size="large" color="#00ffcc" /> : (
        <ScrollView style={styles.scrollTable}>
          {dataAdmin.usuarios.map((item, index) => (
            <View key={index} style={styles.userRow}>
              {item.fotoUrl ? <Image source={{ uri: item.fotoUrl }} style={styles.tableAvatar} /> : <Ionicons name="person" size={30} color="#fff" style={styles.tableAvatar}/>}
              <View style={styles.userDataArea}>
                <Text style={styles.userName}>{item.apellido?.toUpperCase()}, {item.nombre}</Text>
                <Text style={styles.userSubData}>Género: {item.sexo} | Edad: {item.edad} años</Text>
              </View>
              <View style={styles.userVisitsArea}><Text style={styles.visitCounter}>{item.visitas}</Text><Text style={styles.visitLabel}>VISITAS</Text></View>
            </View>
          ))}
        </ScrollView>
      )}
      <View style={styles.footerArea}>
        <TouchableOpacity onPress={() => navigation.goBack()}><Image source={require('../../assets/volver.png')} style={styles.navIcon} /></TouchableOpacity>
        <TouchableOpacity onPress={() => BackHandler.exitApp()}><Image source={require('../../assets/salir.png')} style={styles.navIcon} /></TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  atmContainer: { flex: 1, backgroundColor: '#001f3f', alignItems: 'center', justifyContent: 'center', padding: 20 },
  logoGrande: { width: 100, height: 100, resizeMode: 'contain', marginBottom: 10 },
  atmCard: { backgroundColor: '#002a54', borderRadius: 20, padding: 20, width: '100%', alignItems: 'center', borderWidth: 2, borderColor: '#00ffcc', elevation: 10 },
  atmTitle: { color: '#ffcc00', fontWeight: 'bold', textAlign: 'center', marginBottom: 15, fontSize: 13, letterSpacing: 1 },
  atmDisplay: { backgroundColor: '#000', color: '#00ffcc', fontSize: 28, paddingVertical: 12, paddingHorizontal: 25, borderRadius: 8, letterSpacing: 6, marginBottom: 25, width: '85%', textAlign: 'center', fontWeight: 'bold', borderWidth: 1, borderColor: '#004a91' },
  keyboardGrid: { flexDirection: 'row', flexWrap: 'wrap', width: 260, justifyContent: 'center', gap: 12 },
  keyButton: { backgroundColor: '#001f3f', width: 70, height: 55, borderRadius: 12, justifyContent: 'center', alignItems: 'center', borderWidth: 1, borderColor: '#004a91', elevation: 2 },
  keyText: { color: '#fff', fontSize: 24, fontWeight: 'bold' },
  keyTextBtn: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
  clearKey: { backgroundColor: '#ffb703', width: 70, height: 55, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  mainContainer: { flex: 1, backgroundColor: '#001f3f', paddingHorizontal: 20, paddingTop: 40 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 15 },
  logoPanel: { width: 50, height: 50, resizeMode: 'contain' },
  nombreAppPanel: { width: 140, height: 45, resizeMode: 'contain' },
  panelTitle: { color: '#ffcc00', fontWeight: 'bold', fontSize: 16, textAlign: 'center', marginBottom: 15 },
  cardsRow: { flexDirection: 'row', gap: 12, marginBottom: 20 },
  cardInfo: { flex: 1, backgroundColor: '#002a54', borderRadius: 12, padding: 12, alignItems: 'center', borderWidth: 1, borderColor: '#004a91' },
  cardVisitas: { borderColor: '#00ffcc' },
  cardLabel: { color: '#fff', fontSize: 10, fontWeight: '700', marginBottom: 6 },
  cardValue: { color: '#fff', fontSize: 24, fontWeight: 'bold' },
  scrollTable: { flex: 1 },
  userRow: { flexDirection: 'row', backgroundColor: '#002a54', padding: 12, borderRadius: 12, alignItems: 'center', marginBottom: 10, borderWidth: 1, borderColor: '#004a91' },
  tableAvatar: { width: 50, height: 50, borderRadius: 25 },
  userDataArea: { flex: 1, marginLeft: 12 },
  userName: { color: '#fff', fontWeight: 'bold', fontSize: 14 },
  userSubData: { color: '#00ffcc', fontSize: 12, marginTop: 3 },
  userVisitsArea: { alignItems: 'center', marginLeft: 10 },
  visitCounter: { color: '#ffcc00', fontWeight: 'bold', fontSize: 18 },
  visitLabel: { color: '#aaa', fontSize: 9 },
  footerArea: { flexDirection: 'row', justifyContent: 'space-between', padding: 20 },
  navIcon: { width: 48, height: 48, resizeMode: 'contain' }
});