import React, { useState } from 'react';
import { Button, Text, TextInput, View } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../App';
import { api } from '../lib/api';

export function JobDetailScreen({ route, navigation }: NativeStackScreenProps<RootStackParamList, 'JobDetail'>) {
  const [notes, setNotes] = useState('');
  const update = async (status: string) => {
    await api.patch(`/jobs/${route.params.jobId}/status`, { status, notes, checklist: { inspected: true, tested: true }, partsUsed: [] });
    navigation.goBack();
  };
  return <View style={{ padding: 24, gap: 12 }}><Text style={{ fontSize: 22, fontWeight: '700' }}>Job Workflow</Text><TextInput placeholder="Completion notes" value={notes} onChangeText={setNotes} multiline style={{ minHeight: 100, borderWidth: 1, padding: 12 }} /><Button title="Accept" onPress={() => update('ACCEPTED')} /><Button title="On The Way" onPress={() => update('ON_THE_WAY')} /><Button title="Arrived" onPress={() => update('ARRIVED')} /><Button title="Started" onPress={() => update('STARTED')} /><Button title="Complete + Generate Warranty" onPress={() => update('COMPLETED')} /></View>;
}
