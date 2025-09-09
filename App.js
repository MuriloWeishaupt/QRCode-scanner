import React, { useState, useEffect } from 'react';
import { Text, View, StyleSheet, Button, Linking, ActivityIndicator } from 'react-native';
import { CameraView, Camera } from 'expo-camera';
import { MaterialCommunityIcons } from '@expo/vector-icons';

export default function App() {
  const [temPermissao, setTemPermissao] = useState(null);
  const [foiDigitalizado, setFoiDigitalizado] = useState(false);
  const [dadosCodigo, setDadosCodigo] = useState(null);

  useEffect(() => {
    const solicitarPermissaoCamera = async () => {
      try {
        const { status } = await Camera.requestCameraPermissionsAsync();
        setTemPermissao(status === 'granted');
      } catch (error) {
        console.error('Erro ao solicitar permissão da câmera', error);
        setTemPermissao(false);
      }
    };

    solicitarPermissaoCamera();
  }, []);

  const aoDigitalizarCodigo = ({ type, data }) => {
    setFoiDigitalizado(true);
    setDadosCodigo(data);
    alert(`Código do tipo ${type} com dados ${data} foi digitalizado!`);
  };

  const abrirLink = async () => {
    const podeAbrir = await Linking.canOpenURL(dadosCodigo);
    if (podeAbrir) {
      Linking.openURL(dadosCodigo);
    } else {
      alert('O dado escaneado não é um link válido.');
    }
  };

  if (temPermissao === null) {
    return (
      <View style={styles.centralizado}>
        <ActivityIndicator size="large" color="orange" />
        <Text>Solicitando permissão para usar câmera...</Text>
      </View>
    );
  }

  if (temPermissao === false) {
    return (
      <View style={styles.centralizado}>
        <Text>Sem acesso à câmera. Verifique as permissões nas configurações do dispositivo</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <CameraView
        onBarcodeScanned={foiDigitalizado ? undefined : aoDigitalizarCodigo}
        barcodeScannerSettings={{
          barcodeTypes: ['qr', 'pdf417'],
        }}
        style={StyleSheet.absoluteFillObject}
      />

      {/* Camada de sobreposição com conteúdo */}
      <View style={styles.overlay}>
        <MaterialCommunityIcons name="qrcode-scan" size={100} color="orange" style={styles.icone} />
        <Text style={styles.titulo}>Leitor de QR Code</Text>

        {foiDigitalizado && (
          <>
            <Button
              color="orange"
              title="Toque para digitalizar novamente"
              onPress={() => setFoiDigitalizado(false)}
            />
            <View style={styles.botaoSecundario}>
              <Button color="orange" title={`Abrir Link`} onPress={abrirLink} />
              <Text numberOfLines={1} style={styles.linkPreview}>{dadosCodigo}</Text>
            </View>
          </>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  centralizado: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },

  overlay: {
    position: 'absolute',
    top: 60,
    left: 20,
    right: 20,
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.85)',
    borderRadius: 10,
    padding: 20,
  },

  icone: {
    marginBottom: 10,
  },

  titulo: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
    color: 'darkorange',
  },

  botaoSecundario: {
    marginTop: 15,
    width: '100%',
  },

  linkPreview: {
    marginTop: 10,
    fontSize: 14,
    color: '#555',
    textAlign: 'center',
  },
});
