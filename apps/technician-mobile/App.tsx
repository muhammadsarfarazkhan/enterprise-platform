import React, { useState } from 'react';
import { SafeAreaView, ScrollView, Text, TouchableOpacity, View, TextInput } from 'react-native';

const statuses = ['ACCEPTED', 'ON_THE_WAY', 'ARRIVED', 'STARTED', 'COMPLETED'] as const;

export default function App() {
  const [activeStatus, setActiveStatus] = useState('ASSIGNED');
  const [notes, setNotes] = useState('');
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: '#f8fafc' }}>
      <ScrollView contentContainerStyle={{ padding: 20 }}>
        <Text style={{ fontSize: 28, fontWeight: '800', color: '#0f172a' }}>Technician Jobs</Text>
        <Text style={{ marginTop: 8, color: '#64748b' }}>Simple field workflow for assigned jobs, location, notes, checklist, images, signatures, and parts used.</Text>

        <View style={{ marginTop: 20, padding: 18, borderRadius: 18, backgroundColor: 'white', borderWidth: 1, borderColor: '#e2e8f0' }}>
          <Text style={{ fontSize: 18, fontWeight: '700' }}>Demo Assigned Job</Text>
          <Text style={{ marginTop: 6, color: '#64748b' }}>Customer: customers@lockpay-services.com</Text>
          <Text style={{ marginTop: 4, color: '#64748b' }}>Required service: Standard Lock Service</Text>
          <Text style={{ marginTop: 10, fontWeight: '700' }}>Current status: {activeStatus}</Text>
          <View style={{ marginTop: 14, gap: 10 }}>
            {statuses.map((status) => <TouchableOpacity key={status} onPress={() => setActiveStatus(status)} style={{ padding: 14, borderRadius: 12, backgroundColor: activeStatus === status ? '#0f172a' : '#e2e8f0' }}><Text style={{ color: activeStatus === status ? 'white' : '#0f172a', fontWeight: '700' }}>{status.replaceAll('_', ' ')}</Text></TouchableOpacity>)}
          </View>
        </View>

        <View style={{ marginTop: 20, padding: 18, borderRadius: 18, backgroundColor: 'white', borderWidth: 1, borderColor: '#e2e8f0' }}>
          <Text style={{ fontSize: 18, fontWeight: '700' }}>Completion Details</Text>
          <TextInput value={notes} onChangeText={setNotes} placeholder="Add service notes" multiline style={{ marginTop: 12, minHeight: 90, borderWidth: 1, borderColor: '#cbd5e1', borderRadius: 12, padding: 12 }} />
          <Text style={{ marginTop: 12, color: '#64748b' }}>Checklist: identity verified, service completed, images uploaded, signature collected, parts used recorded.</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
