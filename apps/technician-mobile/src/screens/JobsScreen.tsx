import React from 'react';
import { Button, FlatList, Text, View } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../App';
import { api } from '../lib/api';

export function JobsScreen({ navigation }: NativeStackScreenProps<RootStackParamList, 'Jobs'>) {
  const jobs = useQuery({ queryKey: ['assigned-jobs'], queryFn: () => api.get<any[]>('/jobs/assigned') });
  return <View style={{ flex: 1, padding: 16 }}><Text style={{ fontSize: 24, fontWeight: '700', marginBottom: 12 }}>Assigned Jobs</Text><FlatList data={jobs.data ?? []} keyExtractor={(item) => item.id} renderItem={({ item }) => <View style={{ padding: 16, borderWidth: 1, marginBottom: 10 }}><Text style={{ fontWeight: '700' }}>{item.status}</Text><Text>{item.booking?.customer?.user?.email}</Text><Button title="Open" onPress={() => navigation.navigate('JobDetail', { jobId: item.id })} /></View>} /></View>;
}
