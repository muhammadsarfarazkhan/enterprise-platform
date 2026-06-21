import React, { useState } from 'react';
import { Button, Text, TextInput, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../App';
import { api, setToken } from '../lib/api';

export function LoginScreen({ navigation }: NativeStackScreenProps<RootStackParamList, 'Login'>) {
  const [email, setEmail] = useState('technicians@fieldservice-app.com');
  const [password, setPassword] = useState('Password123!');
  const login = async () => {
    const result = await api.post<{ accessToken: string }>('/auth/login', { email, password });
    setToken(result.accessToken);
    navigation.replace('Jobs');
  };
  return <View style={{ padding: 24, gap: 12 }}><Text style={{ fontSize: 28, fontWeight: '700' }}>Technician Login</Text><TextInput value={email} onChangeText={setEmail} autoCapitalize="none" style={{ borderWidth: 1, padding: 12 }} /><TextInput value={password} onChangeText={setPassword} secureTextEntry style={{ borderWidth: 1, padding: 12 }} /><Button title="Login" onPress={login} /></View>;
}
