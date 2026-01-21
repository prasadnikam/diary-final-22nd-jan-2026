import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, Switch, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../contexts/AuthContext';
import { initEngagementEngine, updateAgentConfig, DEFAULT_AGENT_CONFIG } from '../services/engagementEngine';
import { AgentConfig } from '../types';

const OptionSelector = ({ label, options, value, onSelect }: any) => (
    <View style={styles.optionContainer}>
        <Text style={styles.optionLabel}>{label}</Text>
        <View style={styles.selectorRow}>
            {options.map((opt: string) => (
                <TouchableOpacity
                    key={opt}
                    style={[styles.selectorBtn, value === opt && styles.selectorBtnActive]}
                    onPress={() => onSelect(opt)}
                >
                    <Text style={[styles.selectorText, value === opt && styles.selectorTextActive]}>
                        {opt.replace('_', ' ')}
                    </Text>
                </TouchableOpacity>
            ))}
        </View>
    </View>
);

const BrainSettingsScreen = () => {
    const navigation = useNavigation();
    const { user } = useAuth();
    const [config, setConfig] = useState<AgentConfig>(DEFAULT_AGENT_CONFIG);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const loadConfig = async () => {
            if (user?.id) {
                const loaded = await initEngagementEngine(user.id);
                setConfig(loaded);
                setLoading(false);
            }
        };
        loadConfig();
    }, [user]);

    const handleSave = async (newConfig: AgentConfig) => {
        setConfig(newConfig);
        if (user?.id) {
            await updateAgentConfig(user.id, newConfig);
        }
    };

    if (loading) return <View style={styles.container}><Text>Loading Brain...</Text></View>;

    return (
        <SafeAreaView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => navigation.goBack()}>
                    <Ionicons name="arrow-back" size={24} color="#000" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>Engagement Engine</Text>
                <View style={{ width: 24 }} />
            </View>

            <ScrollView contentContainerStyle={styles.content}>
                <View style={styles.card}>
                    <View style={styles.row}>
                        <Text style={styles.label}>Enable Agent</Text>
                        <Switch
                            value={config.enabled}
                            onValueChange={(val) => handleSave({ ...config, enabled: val })}
                        />
                    </View>
                    <Text style={styles.description}>
                        Allow the AI to proactively analyze your journal and interact with you.
                    </Text>
                </View>

                {config.enabled && (
                    <>
                        <Text style={styles.sectionTitle}>Persona Matrix</Text>

                        <OptionSelector
                            label="Tone"
                            options={['COMPASSIONATE', 'STOIC', 'TOUGH_LOVE']}
                            value={config.tone}
                            onSelect={(val: any) => handleSave({ ...config, tone: val })}
                        />

                        <OptionSelector
                            label="Humor"
                            options={['SERIOUS', 'WITTY', 'SARCASTIC']}
                            value={config.humor}
                            onSelect={(val: any) => handleSave({ ...config, humor: val })}
                        />

                        <OptionSelector
                            label="Verbosity"
                            options={['CONCISE', 'CONVERSATIONAL', 'VERBOSE']}
                            value={config.verbosity}
                            onSelect={(val: any) => handleSave({ ...config, verbosity: val })}
                        />

                        <Text style={styles.sectionTitle}>Behavior</Text>

                        <OptionSelector
                            label="Proactivity"
                            options={['REACTIVE', 'BALANCED', 'PROACTIVE']}
                            value={config.proactivity}
                            onSelect={(val: any) => handleSave({ ...config, proactivity: val })}
                        />
                        <Text style={styles.subDescription}>
                            Reactive: Only replies when asked.{"\n"}
                            Proactive: Sends notifications and checks in.
                        </Text>

                        <OptionSelector
                            label="Memory Scope"
                            options={['RECENT', 'DEEP']}
                            value={config.memoryScope}
                            onSelect={(val: any) => handleSave({ ...config, memoryScope: val })}
                        />
                    </>
                )}
            </ScrollView>
        </SafeAreaView>
    );
};

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f8f9fa' },
    header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 16 },
    headerTitle: { fontSize: 20, fontWeight: 'bold' },
    content: { padding: 16 },
    card: { backgroundColor: '#fff', padding: 16, borderRadius: 12, marginBottom: 20 },
    row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
    label: { fontSize: 18, fontWeight: '600' },
    description: { color: '#666', fontSize: 14 },
    subDescription: { color: '#888', fontSize: 12, marginTop: 4, fontStyle: 'italic' },
    sectionTitle: { fontSize: 16, fontWeight: 'bold', marginTop: 16, marginBottom: 12, color: '#444' },
    optionContainer: { marginBottom: 20 },
    optionLabel: { fontSize: 14, fontWeight: '600', marginBottom: 8, color: '#333' },
    selectorRow: { flexDirection: 'row', backgroundColor: '#e9ecef', borderRadius: 8, padding: 2 },
    selectorBtn: { flex: 1, paddingVertical: 8, alignItems: 'center', borderRadius: 6 },
    selectorBtnActive: { backgroundColor: '#fff', shadowColor: '#000', shadowOffset: { width: 0, height: 1 }, shadowOpacity: 0.1, shadowRadius: 2 },
    selectorText: { fontSize: 12, color: '#666' },
    selectorTextActive: { fontWeight: 'bold', color: '#000' }
});

export default BrainSettingsScreen;
