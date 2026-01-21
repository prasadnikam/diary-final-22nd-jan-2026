import React, { useState, useEffect } from 'react';
import {
    StyleSheet,
    View,
    Text,
    ScrollView,
    TextInput,
    TouchableOpacity,
    Alert,
    Switch,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAuth } from '../contexts/AuthContext';
import { saveGeminiKey } from '../services/auth';
import { setApiKey as setServiceApiKey } from '../services/geminiService';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { theme } from '../constants/theme';
import { useTheme } from '../contexts/ThemeContext';
import { useNavigation } from '@react-navigation/native';

export default function SettingsScreen() {
    const navigation = useNavigation();
    const { user, logout } = useAuth();
    const { toggleTheme, isDark } = useTheme();
    const insets = useSafeAreaInsets();

    const [apiKey, setApiKey] = useState('');
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        if (user?.geminiApiKey) {
            setApiKey(user.geminiApiKey);
        }
    }, [user]);

    const handleSaveApiKey = async () => {
        if (!user) return;
        if (!apiKey.trim()) {
            Alert.alert('Error', 'Please enter an API key');
            return;
        }

        setSaving(true);
        try {
            await saveGeminiKey(user.id, apiKey.trim());
            setApiKey(apiKey.trim());
            setServiceApiKey(apiKey.trim()); // Update runtime service explicitly
            Alert.alert('Success', 'Gemini API key saved to your secure profile!');
        } catch (error) {
            Alert.alert('Error', 'Failed to save API key');
        } finally {
            setSaving(false);
        }
    };

    const handleLogout = () => {
        Alert.alert(
            'Logout',
            'Are you sure you want to log out?',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Logout',
                    style: 'destructive',
                    onPress: async () => {
                        await logout();
                    },
                },
            ]
        );
    };

    return (
        <ScrollView style={[styles.container, { paddingTop: insets.top, backgroundColor: isDark ? '#0F172A' : '#F3F4F6' }]}>
            <View style={[styles.header, { backgroundColor: isDark ? '#1E293B' : '#fff', borderBottomColor: isDark ? '#334155' : '#E5E7EB' }]}>
                <Text style={[styles.headerTitle, { color: isDark ? '#F8FAFC' : '#111827' }]}>Settings</Text>
            </View>

            {/* Profile Card */}
            {user && (
                <View style={[styles.profileCard, { backgroundColor: isDark ? '#1E293B' : '#fff' }]}>
                    <View style={styles.avatar}>
                        <Text style={styles.avatarText}>{user.username.charAt(0).toUpperCase()}</Text>
                    </View>
                    <View style={styles.profileInfo}>
                        <Text style={[styles.profileName, { color: isDark ? '#F8FAFC' : '#1F2937' }]}>{user.username}</Text>
                        <Text style={styles.profileJoined}>Joined {new Date(user.createdAt).toLocaleDateString()}</Text>
                    </View>
                </View>
            )}

            <View style={[styles.section, { backgroundColor: isDark ? '#1E293B' : '#ffffff' }]}>
                <Text style={[styles.sectionTitle, { color: isDark ? '#F8FAFC' : '#1F2937' }]}>Gemini AI Configuration</Text>
                <Text style={[styles.sectionDescription, { color: isDark ? '#94A3B8' : '#4B5563' }]}>
                    To power the AI features, paste your Gemini API key below.
                    It is stored securely on your device.
                </Text>

                <TextInput
                    style={[styles.input, {
                        backgroundColor: isDark ? '#0F172A' : '#F9FAFB',
                        borderColor: isDark ? '#334155' : '#E5E7EB',
                        color: isDark ? '#F8FAFC' : '#1F2937'
                    }]}
                    placeholder="Enter your Gemini API key"
                    placeholderTextColor={isDark ? '#64748B' : '#9CA3AF'}
                    value={apiKey}
                    onChangeText={setApiKey}
                    secureTextEntry
                    autoCapitalize="none"
                />

                <TouchableOpacity
                    style={[styles.button, saving && { opacity: 0.7 }]}
                    onPress={handleSaveApiKey}
                    disabled={saving}
                >
                    <Text style={styles.buttonText}>{saving ? 'Saving...' : 'Save API Key'}</Text>
                </TouchableOpacity>
                <TouchableOpacity onPress={() => Alert.alert('Info', 'Get your key at aistudio.google.com')}>
                    <Text style={styles.link}>Where do I get a key?</Text>
                </TouchableOpacity>
            </View>

            <View style={[styles.section, { backgroundColor: isDark ? '#1E293B' : '#ffffff' }]}>
                <Text style={[styles.sectionTitle, { color: isDark ? '#F8FAFC' : '#1F2937' }]}>Preferences</Text>
                <View style={styles.settingRow}>
                    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                        <Ionicons name="moon-outline" size={20} color={isDark ? '#cbd5e1' : '#374151'} style={{ marginRight: 8 }} />
                        <Text style={[styles.settingLabel, { color: isDark ? '#F8FAFC' : '#374151' }]}>Dark Mode</Text>
                    </View>
                    <Switch
                        value={isDark}
                        onValueChange={toggleTheme}
                        trackColor={{ false: '#d1d5db', true: theme.colors.primary }}
                        thumbColor={isDark ? '#ffffff' : '#f3f4f6'}
                    />
                </View>
            </View>

            <View style={[styles.section, { backgroundColor: isDark ? '#1E293B' : '#ffffff' }]}>
                <Text style={[styles.sectionTitle, { color: isDark ? '#F8FAFC' : '#1F2937' }]}>Account</Text>
                <TouchableOpacity
                    style={[styles.button, styles.dangerButton]}
                    onPress={handleLogout}
                >
                    <Ionicons name="log-out-outline" size={20} color="#ffffff" style={{ marginRight: 8 }} />
                    <Text style={styles.buttonText}>Logout</Text>
                </TouchableOpacity>
            </View>

            <View style={styles.footer}>
                <Text style={styles.footerText}>Diary AI v1.0.0</Text>
                <Text style={styles.footerText}>Local-First & Secure</Text>
            </View>

            <View style={{ height: 40 }} />
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    header: {
        paddingHorizontal: 20,
        paddingVertical: 16,
        borderBottomWidth: 1,
        marginBottom: 20,
    },
    headerTitle: {
        fontSize: 24,
        fontWeight: '800',
    },
    profileCard: {
        flexDirection: 'row',
        alignItems: 'center',
        marginHorizontal: 16,
        marginBottom: 20,
        padding: 20,
        borderRadius: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 8,
        elevation: 2,
    },
    avatar: {
        width: 60,
        height: 60,
        borderRadius: 30,
        backgroundColor: theme.colors.primary,
        justifyContent: 'center',
        alignItems: 'center',
        marginRight: 16,
    },
    avatarText: {
        fontSize: 24,
        fontWeight: 'bold',
        color: '#fff',
    },
    profileInfo: {
        flex: 1,
    },
    profileName: {
        fontSize: 20,
        fontWeight: '700',
    },
    profileJoined: {
        fontSize: 14,
        color: '#6B7280',
        marginTop: 4,
    },
    section: {
        marginHorizontal: 16,
        marginBottom: 16,
        padding: 20,
        borderRadius: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 2,
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: '700',
        marginBottom: 12,
    },
    sectionDescription: {
        fontSize: 14,
        marginBottom: 16,
        lineHeight: 20,
    },
    link: {
        color: theme.colors.primary,
        fontSize: 14,
        fontWeight: '600',
        textAlign: 'center',
        marginTop: 12,
    },
    input: {
        borderWidth: 1,
        borderRadius: 12,
        padding: 14,
        fontSize: 16,
        marginBottom: 16,
    },
    button: {
        backgroundColor: theme.colors.primary,
        paddingVertical: 14,
        borderRadius: 12,
        alignItems: 'center',
        flexDirection: 'row',
        justifyContent: 'center',
    },
    dangerButton: {
        backgroundColor: '#EF4444',
    },
    buttonText: {
        color: '#ffffff',
        fontWeight: '700',
        fontSize: 16,
    },
    settingRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingVertical: 4,
    },
    settingLabel: {
        fontSize: 16,
        fontWeight: '500',
    },
    footer: {
        alignItems: 'center',
        padding: 20,
    },
    footerText: {
        color: '#9CA3AF',
        fontSize: 12,
        marginBottom: 4,
    },
});
