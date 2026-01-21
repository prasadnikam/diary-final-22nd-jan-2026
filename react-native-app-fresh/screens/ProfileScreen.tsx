import React, { useState, useEffect } from 'react';
import {
    StyleSheet,
    View,
    Text,
    TouchableOpacity,
    Image,
    ScrollView,
    Switch,
    Alert,
    TextInput
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { theme } from '../constants/theme';
import { getDB } from '../services/database';
import { useAuth } from '../contexts/AuthContext';

export default function ProfileScreen() {
    const { logout } = useAuth();
    const insets = useSafeAreaInsets();
    const navigation = useNavigation<any>();

    // User Stats
    const [stats, setStats] = useState({
        entries: 0,
        streak: 0,
        memories: 0
    });

    // Settings State
    const [apiKey, setApiKey] = useState('');
    const [showApiKey, setShowApiKey] = useState(false);
    const [notificationsEnabled, setNotificationsEnabled] = useState(true);

    useEffect(() => {
        loadData();
    }, []);

    const loadData = async () => {
        // Load API Key
        const key = await AsyncStorage.getItem('GEMINI_API_KEY');
        if (key) setApiKey(key);

        // Load Stats (Mock logic for now, real DB count later)
        try {
            const db = await getDB();
            if (db) {
                const countResult = await db.getAllAsync('SELECT COUNT(*) as c FROM diaries');
                const entriesCount = (countResult[0] as any).c;

                const friendCountResult = await db.getAllAsync('SELECT COUNT(*) as c FROM friends');
                const friendsCount = (friendCountResult[0] as any).c;

                setStats({
                    entries: entriesCount,
                    streak: 3, // Mock streak
                    memories: friendsCount
                });
            }
        } catch (e) {
            console.log('Error loading stats', e);
        }
    };

    const handleSaveApiKey = async () => {
        if (!apiKey.trim()) {
            Alert.alert('Error', 'Please enter a valid API key');
            return;
        }
        await AsyncStorage.setItem('GEMINI_API_KEY', apiKey.trim());
        Alert.alert('Success', 'API Key saved successfully!');
    };

    const handleClearData = () => {
        Alert.alert(
            'Clear All Data',
            'Are you sure? This action cannot be undone.',
            [
                { text: 'Cancel', style: 'cancel' },
                {
                    text: 'Clear',
                    style: 'destructive',
                    onPress: async () => {
                        await AsyncStorage.clear();
                        // Optional: Clear DB
                        Alert.alert('Reset', 'App data cleared. Please restart.');
                    }
                }
            ]
        );
    };

    return (
        <ScrollView style={[styles.container, { paddingTop: insets.top }]}>
            {/* Header */}
            <View style={styles.header}>
                <View style={styles.headerTitleContainer} pointerEvents="none">
                    <Text style={styles.headerTitle}>Profile</Text>
                </View>
                {/* Left placeholder if needed, or just nothing. Since using absolute center, we don't need left spacer to balance right icon */}
                <View style={{ width: 24, opacity: 0 }} />
                <TouchableOpacity onPress={() => { }}>
                    <Ionicons name="share-social-outline" size={24} color="#0F172A" />
                </TouchableOpacity>
            </View>

            {/* Profile Card */}
            <View style={styles.profileCard}>
                <Image
                    source={{ uri: 'https://api.dicebear.com/9.x/avataaars/png?seed=Felix' }}
                    style={styles.avatar}
                />
                <Text style={styles.userName}>My Diary</Text>
                <Text style={styles.userHandle}>@mydiary</Text>

                <View style={styles.statsContainer}>
                    <View style={styles.statItem}>
                        <Text style={styles.statValue}>{stats.entries}</Text>
                        <Text style={styles.statLabel}>Entries</Text>
                    </View>
                    <View style={styles.divider} />
                    <View style={styles.statItem}>
                        <Text style={styles.statValue}>{stats.streak} 🔥</Text>
                        <Text style={styles.statLabel}>Streak</Text>
                    </View>
                    <View style={styles.divider} />
                    <View style={styles.statItem}>
                        <Text style={styles.statValue}>{stats.memories}</Text>
                        <Text style={styles.statLabel}>Friends</Text>
                    </View>
                </View>
            </View>

            {/* Settings Section */}
            <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Configuration</Text>
            </View>

            {/* API Key */}
            <View style={styles.settingCard}>
                <View style={styles.inputLabelRow}>
                    <Text style={styles.label}>Gemini API Key</Text>
                    <TouchableOpacity onPress={handleSaveApiKey}>
                        <Text style={styles.saveLink}>Save</Text>
                    </TouchableOpacity>
                </View>
                <View style={styles.inputContainer}>
                    <TextInput
                        style={styles.input}
                        value={apiKey}
                        onChangeText={setApiKey}
                        secureTextEntry={!showApiKey}
                        placeholder="Enter API Key"
                    />
                    <TouchableOpacity onPress={() => setShowApiKey(!showApiKey)} style={styles.eyeIcon}>
                        <Ionicons name={showApiKey ? "eye-off-outline" : "eye-outline"} size={20} color="#64748B" />
                    </TouchableOpacity>
                </View>
                <Text style={styles.helperText}>Required for AI features. Get one at aistudio.google.com</Text>
            </View>

            {/* Notification Toggle */}
            <View style={styles.settingRowCard}>
                <View style={styles.settingRowcontent}>
                    <Ionicons name="notifications-outline" size={22} color="#0F172A" />
                    <Text style={styles.settingRowLabel}>Push Notifications</Text>
                </View>
                <Switch
                    trackColor={{ false: "#E2E8F0", true: theme.colors.primary }}
                    value={notificationsEnabled}
                    onValueChange={setNotificationsEnabled}
                />
            </View>

            {/* Crew Settings Link */}
            <TouchableOpacity
                style={styles.settingRowCard}
                onPress={() => navigation.navigate('Diary', { screen: 'Memories', params: { screen: 'Crew' } })}
            >
                <View style={styles.settingRowcontent}>
                    <Ionicons name="people-outline" size={22} color="#0F172A" />
                    <Text style={styles.settingRowLabel}>Manage The Crew</Text>
                </View>
                <Ionicons name="chevron-forward" size={20} color="#94A3B8" />
            </TouchableOpacity>

            {/* Account Actions */}
            <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Account</Text>
            </View>

            <TouchableOpacity style={styles.logOutCard} onPress={logout}>
                <Ionicons name="log-out-outline" size={22} color="#0F172A" />
                <Text style={styles.logOutText}>Log Out</Text>
            </TouchableOpacity>

            {/* Danger Zone */}
            <View style={styles.sectionHeader}>
                <Text style={[styles.sectionTitle, { color: '#EF4444' }]}>Danger Zone</Text>
            </View>

            <TouchableOpacity style={styles.dangerCard} onPress={handleClearData}>
                <Ionicons name="trash-outline" size={22} color="#EF4444" />
                <Text style={styles.dangerText}>Clear All App Data</Text>
            </TouchableOpacity>

            <View style={{ height: 100 }} />
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F8FAFC',
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingVertical: 12,
    },
    headerTitleContainer: {
        position: 'absolute',
        left: 0,
        right: 0,
        top: 0,
        bottom: 0,
        justifyContent: 'center',
        alignItems: 'center',
    },
    headerTitle: {
        fontSize: 17,
        fontWeight: '600',
        color: '#0F172A',
    },
    profileCard: {
        alignItems: 'center',
        backgroundColor: '#fff',
        marginHorizontal: 20,
        marginTop: 10,
        paddingVertical: 24,
        borderRadius: 24,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.05,
        shadowRadius: 12,
        elevation: 2,
    },
    avatar: {
        width: 80,
        height: 80,
        borderRadius: 40,
        backgroundColor: '#F1F5F9',
        marginBottom: 12,
    },
    userName: {
        fontSize: 20,
        fontWeight: '800',
        color: '#0F172A',
        marginBottom: 4,
    },
    userHandle: {
        fontSize: 14,
        color: '#64748B',
        marginBottom: 20,
    },
    statsContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 20,
    },
    statItem: {
        alignItems: 'center',
        paddingHorizontal: 20,
    },
    statValue: {
        fontSize: 18,
        fontWeight: '700',
        color: '#0F172A',
        marginBottom: 4,
    },
    statLabel: {
        fontSize: 12,
        color: '#64748B',
        fontWeight: '500',
    },
    divider: {
        width: 1,
        height: 30,
        backgroundColor: '#E2E8F0',
    },
    sectionHeader: {
        paddingHorizontal: 24,
        marginTop: 24,
        marginBottom: 12,
    },
    sectionTitle: {
        fontSize: 14,
        fontWeight: '700',
        color: '#94A3B8',
        textTransform: 'uppercase',
        letterSpacing: 0.5,
    },
    settingCard: {
        backgroundColor: '#fff',
        marginHorizontal: 20,
        padding: 16,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: '#E2E8F0',
    },
    inputLabelRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 8,
    },
    label: {
        fontSize: 14,
        fontWeight: '600',
        color: '#0F172A',
    },
    saveLink: {
        fontSize: 14,
        fontWeight: '600',
        color: theme.colors.primary,
    },
    inputContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F8FAFC',
        borderRadius: 12,
        paddingHorizontal: 12,
        height: 44,
        borderWidth: 1,
        borderColor: '#E2E8F0',
    },
    input: {
        flex: 1,
        fontSize: 15,
        color: '#0F172A',
    },
    eyeIcon: {
        padding: 4,
    },
    helperText: {
        fontSize: 12,
        color: '#94A3B8',
        marginTop: 8,
    },
    settingRowCard: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        backgroundColor: '#fff',
        marginHorizontal: 20,
        marginTop: 12,
        padding: 16,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: '#E2E8F0',
    },
    settingRowcontent: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
    },
    settingRowLabel: {
        fontSize: 15,
        fontWeight: '600',
        color: '#0F172A',
    },
    dangerCard: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#FEF2F2',
        marginHorizontal: 20,
        padding: 16,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: '#FECACA',
        gap: 8,
    },
    dangerText: {
        fontSize: 15,
        fontWeight: '600',
        color: '#EF4444',
    },
    logOutCard: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        backgroundColor: '#fff',
        marginHorizontal: 20,
        padding: 16,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: '#E2E8F0',
        gap: 8,
    },
    logOutText: {
        fontSize: 15,
        fontWeight: '600',
        color: '#0F172A',
    }
});
