import React, { useEffect, useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet, FlatList, ActivityIndicator, Alert } from "react-native";
import { auth, db } from "../firebaseConfig";

export default function Home({ sair }) {
  const [username, setUsername] = useState("");
  const [sorvetes, setSorvetes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUser = async () => {
      const user = auth.currentUser;
      if (user) {
        const docRef = db.collection("usuarios").doc(user.uid);
        const docSnap = await docRef.get();
        if (docSnap.exists) {
          setUsername(docSnap.data().username);
        }
      }
    };

    const fetchSorvetes = async () => {
      // IMPORTANTE: Troque 'SEU_IP_AQUI' pelo IP do seu computador!
      // Se estiver usando o emulador do Android, pode usar '10.0.2.2'.
      // Se estiver no seu celular, use o IP da sua máquina (ex: 192.168.0.10).
      const ip = "192.168.56.167"; 

      try {
        const response = await fetch(`http://${ip}/PRETCC/api3.html`);
        const textData = await response.text();

        // Processa os dados de texto para um formato de objeto
        const linhas = textData.trim().split('\n');
        const dadosProcessados = linhas.map(linha => {
          const partes = linha.split('|').map(p => p.trim());
          const sabor = partes[0].replace('Sabor:', '').trim();
          const tipo = partes[1].replace('Tipo:', '').trim();
          const descricao = partes[2].replace('Descrição:', '').trim();
          return { id: sabor, sabor, tipo, descricao };
        });

        setSorvetes(dadosProcessados);
      } catch (error) {
        console.error(error);
        Alert.alert("Erro ao buscar sorvetes", "Verifique se o servidor local está rodando e se o IP está correto.");
      } finally {
        setLoading(false);
      }
    };

    fetchUser();
    fetchSorvetes();
  }, []);

  const logout = async () => {
    await auth.signOut();
    sair(); // volta para login
  };
  
  const renderItem = ({ item }) => (
    <View style={styles.itemContainer}>
      <Text style={styles.itemSabor}>{item.sabor}</Text>
      <Text style={styles.itemTipo}>Tipo: {item.tipo}</Text>
      <Text style={styles.itemDescricao}>{item.descricao}</Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Olá, {username}!</Text>
      <Text style={styles.subtitle}>Nossos Sabores:</Text>
      {loading ? <ActivityIndicator size="large" color="#0000ff" /> : (
        <FlatList data={sorvetes} renderItem={renderItem} keyExtractor={item => item.id} style={styles.list} />
      )}
      <TouchableOpacity style={styles.button} onPress={logout}>
        <Text style={styles.buttonText}>Sair</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex:1, justifyContent: "center", alignItems:"center", padding: 20, paddingTop: 50 },
  title: { fontSize:24, fontWeight:"bold" },
  subtitle: { fontSize: 18, marginVertical: 15, color: '#555' },
  list: {
    width: '100%',
  },
  itemContainer: {
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 8,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: '#eee',
  },
  itemSabor: {
    fontSize: 18,
    fontWeight: 'bold',
  },
  itemTipo: {
    fontSize: 14,
    color: 'gray',
  },
  itemDescricao: {
    fontSize: 14,
    marginTop: 5,
  },
  button: { backgroundColor:"#f44336", padding:15, borderRadius:5, marginTop: 20 },
  buttonText: { color:"#fff", fontWeight:"bold" },
});
