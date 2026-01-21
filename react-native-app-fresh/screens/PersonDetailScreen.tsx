import React, { useState, useCallback, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Modal, TextInput, Switch, Alert, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ArrowLeft, CheckCircle, Edit2, Mic, X, Save } from 'lucide-react-native';
import { useNavigation, useRoute, useFocusEffect } from '@react-navigation/native';
import { Heart } from 'lucide-react-native';
import { getEntityInteractions, getFriends, saveFriend } from '../services/database';
import { FriendProfile } from '../types';
import { theme } from '../constants/theme';
import { getPersonColor } from '../constants/aesthetics';
import { useAuth } from '../contexts/AuthContext';

export default function PersonDetailScreen() {
    const navigation = useNavigation();
    const route = useRoute();
    const { user } = useAuth();
    const { person: initialPerson } = route.params as any;

    const [interactions, setInteractions] = useState<any[]>([]);
    const [vibeScore, setVibeScore] = useState(initialPerson.vibeScore || 50);
    const [fullProfile, setFullProfile] = useState<FriendProfile | null>(null);
    const [isEditing, setIsEditing] = useState(false);

    // Edit State
    const [editBio, setEditBio] = useState('');
    const [editAge, setEditAge] = useState('');
    const [editTone, setEditTone] = useState('SUPPORTIVE');
    const [editFrequency, setEditFrequency] = useState('SOMETIMES');
    const [editEnabled, setEditEnabled] = useState(true);
    const [saving, setSaving] = useState(false);

    useFocusEffect(
        useCallback(() => {
            if (user) {
                loadInteractions();
                loadFullProfile();
            }
        }, [user])
    );

    const loadInteractions = async () => {
        if (!initialPerson?.id || !user) return;
        const data = await getEntityInteractions(user.id, initialPerson.id);
        if (data.length > 0) {
            const avgSentiment = data.reduce((sum: number, item: any) => sum + (item.sentiment || 0.5), 0) / data.length;
            setVibeScore(Math.round(avgSentiment * 100));
        }
        setInteractions(data);
    };

    const loadFullProfile = async () => {
        if (!user) return;
        const friends = await getFriends(user.id);
        const found = friends.find(f => f.id === initialPerson.id);
        if (found) {
            setFullProfile(found);
            setEditBio(found.bio || found.context || '');
            setEditAge(found.age ? found.age.toString() : '');
            setEditTone(found.interactionConfig?.tone || 'SUPPORTIVE');
            setEditFrequency(found.interactionConfig?.frequency || 'SOMETIMES');
            setEditEnabled(found.interactionConfig?.enabled ?? true);
        } else {
            // If not in friends table yet (just extracted entity), safeguard
            setFullProfile({
                id: initialPerson.id,
                name: initialPerson.name,
                personality: 'Friend',
                context: initialPerson.context || '',
                voiceName: 'Puck', // Default
                avatarUrl: initialPerson.avatar,
                synced: false
            });
            setEditBio(initialPerson.context || '');
        }
    };

    const handleSave = async () => {
        if (!fullProfile || !user) return;
        setSaving(true);
        try {
            const updatedProfile: FriendProfile = {
                ...fullProfile,
                bio: editBio,
                age: parseInt(editAge) || undefined,
                interactionConfig: {
                    tone: editTone as any,
                    frequency: editFrequency as any,
                    enabled: editEnabled
                }
            };

            await saveFriend(user.id, updatedProfile);
            setFullProfile(updatedProfile);
            setIsEditing(false);
            Alert.alert('Success', 'Friend profile updated!');
        } catch (error) {
            Alert.alert('Error', 'Failed to save profile');
        } finally {
            setSaving(false);
        }
    };

    const formatDate = (dateString: string) => {
        if (!dateString) return '';
        const date = new Date(dateString);
        return date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
    };

    const colorScheme = fullProfile ? getPersonColor(fullProfile.name) : (initialPerson.bgColor ? { colors: [initialPerson.bgColor, initialPerson.bgColor], accent: initialPerson.bgColor } : getPersonColor(initialPerson.name));
    const bgColor = colorScheme.colors ? colorScheme.colors[0] : theme.colors.primary;
    const accentColor = colorScheme.accent || theme.colors.primary;

    return (
        <SafeAreaView style={[styles.container, { backgroundColor: bgColor }]} edges={['top']}>
            <ScrollView contentContainerStyle={{ paddingBottom: 40 }}>
                {/* Header */}
                <View style={styles.header}>
                    <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
                        <ArrowLeft size={24} color="#FFFFFF" />
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>PROFILE</Text>
                    <TouchableOpacity onPress={() => setIsEditing(true)} style={styles.backButton}>
                        <Edit2 size={20} color="#FFFFFF" />
                    </TouchableOpacity>
                </View>

                {/* Profile Avatar & Info */}
                <View style={styles.profileSection}>
                    <View style={styles.avatarContainer}>
                        <Text style={styles.avatar}>{initialPerson.emoji || '👤'}</Text>
                    </View>
                    <Text style={styles.name}>{fullProfile?.name || initialPerson.name}</Text>
                    <View style={styles.badge}>
                        <Text style={styles.badgeText}>{initialPerson.relation?.toUpperCase() || 'FRIEND'}</Text>
                    </View>
                </View>

                {/* Main Content Card */}
                <View style={styles.contentCard}>
                    {/* Bio Section */}
                    <View style={styles.bioCard}>
                        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                            <Text style={styles.bioLabel}>CONTEXT</Text>
                            {!fullProfile?.bio && (
                                <TouchableOpacity onPress={() => setIsEditing(true)}>
                                    <Text style={[styles.bioLabel, { color: accentColor }]}>+ ADD</Text>
                                </TouchableOpacity>
                            )}
                        </View>
                        {fullProfile?.bio ? (
                            <Text style={styles.bioText}>{fullProfile.bio}</Text>
                        ) : (
                            <TouchableOpacity onPress={() => setIsEditing(true)}>
                                <Text style={[styles.bioText, { fontStyle: 'italic', color: '#94A3B8' }]}>
                                    No context added. Tap to add details about your relationship.
                                </Text>
                            </TouchableOpacity>
                        )}
                    </View>

                    {/* Vibe Card */}
                    <View style={styles.vibeCard}>
                        <View>
                            <Text style={styles.vibeLabel}>RELATIONSHIP VIBE</Text>
                            <Text style={styles.vibeScore}>{vibeScore}/100</Text>
                        </View>
                        <View style={[styles.heartContainer, { backgroundColor: bgColor }]}>
                            <Heart size={24} color="#FFFFFF" fill="#FFFFFF" />
                        </View>
                    </View>

                    {/* Interactions */}
                    <Text style={styles.logHeader}>•  INTERACTION LOG</Text>
                    {interactions.length === 0 ? (
                        <Text style={styles.emptyText}>No interactions recorded yet.</Text>
                    ) : (
                        interactions.map((item, index) => (
                            <View key={item.id || index} style={styles.timelineItem}>
                                <View style={styles.timelineLeft}>
                                    <Text style={styles.dateText}>{formatDate(item.date)}</Text>
                                    <View style={[styles.timelineDot, { backgroundColor: bgColor }]} />
                                    {index !== interactions.length - 1 && <View style={styles.timelineLine} />}
                                </View>
                                <View style={styles.interactionCard}>
                                    <Text style={styles.interactionText}>{item.snippet || 'Interaction logged'}</Text>
                                    <View style={styles.verificationRow}>
                                        <CheckCircle size={12} color="#9E9E9E" style={{ marginRight: 4 }} />
                                        <Text style={styles.verificationText}>VERIFIED MEMORY</Text>
                                    </View>
                                </View>
                            </View>
                        ))
                    )}
                </View>
            </ScrollView>

            {/* Edit Modal */}
            <Modal visible={isEditing} animationType="slide" presentationStyle="pageSheet">
                <View style={styles.modalContainer}>
                    <View style={styles.modalHeader}>
                        <Text style={styles.modalTitle}>Edit Profile</Text>
                        <TouchableOpacity onPress={() => setIsEditing(false)}>
                            <X size={24} color="#0F172A" />
                        </TouchableOpacity>
                    </View>
                    <ScrollView contentContainerStyle={styles.modalContent}>

                        <View style={styles.inputGroup}>
                            <Text style={styles.label}>Context / Bio</Text>
                            <View style={styles.textAreaContainer}>
                                <TextInput
                                    style={styles.textArea}
                                    multiline
                                    value={editBio}
                                    onChangeText={setEditBio}
                                    placeholder="Add context needed for AI (e.g. Childhood friend, loves soccer...)"
                                />
                                <TouchableOpacity style={styles.micButton}>
                                    <Mic size={20} color={theme.colors.primary} />
                                </TouchableOpacity>
                            </View>
                            <Text style={styles.helperText}>The AI uses this to understand who they are.</Text>
                        </View>

                        <View style={styles.row}>
                            <View style={[styles.inputGroup, { flex: 1 }]}>
                                <Text style={styles.label}>Age</Text>
                                <TextInput
                                    style={styles.input}
                                    value={editAge}
                                    onChangeText={setEditAge}
                                    keyboardType="numeric"
                                    placeholder="25"
                                />
                            </View>
                            <View style={[styles.inputGroup, { flex: 1, marginLeft: 16 }]}>
                                <Text style={styles.label}>AI Interaction</Text>
                                <View style={styles.switchRow}>
                                    <Text style={styles.switchLabel}>{editEnabled ? 'Enabled' : 'Disabled'}</Text>
                                    <Switch value={editEnabled} onValueChange={setEditEnabled} />
                                </View>
                            </View>
                        </View>

                        <Text style={styles.sectionHeader}>Persona Settings</Text>

                        <View style={styles.inputGroup}>
                            <Text style={styles.label}>Tone</Text>
                            <View style={styles.pillContainer}>
                                {['SUPPORTIVE', 'FUNNY', 'ROAST', 'MOTIVATIONAL', 'PHILOSOPHICAL'].map((t) => (
                                    <TouchableOpacity
                                        key={t}
                                        style={[styles.pill, editTone === t && styles.activePill]}
                                        onPress={() => setEditTone(t)}
                                    >
                                        <Text style={[styles.pillText, editTone === t && styles.activePillText]}>{t}</Text>
                                    </TouchableOpacity>
                                ))}
                            </View>
                        </View>

                        <View style={styles.inputGroup}>
                            <Text style={styles.label}>Comment Frequency</Text>
                            <View style={styles.pillContainer}>
                                {['ALWAYS', 'SOMETIMES', 'RARELY', 'NEVER'].map((f) => (
                                    <TouchableOpacity
                                        key={f}
                                        style={[styles.pill, editFrequency === f && styles.activePill]}
                                        onPress={() => setEditFrequency(f)}
                                    >
                                        <Text style={[styles.pillText, editFrequency === f && styles.activePillText]}>{f}</Text>
                                    </TouchableOpacity>
                                ))}
                            </View>
                        </View>

                        <View style={{ height: 40 }} />
                        <TouchableOpacity style={[styles.saveButton, { backgroundColor: bgColor }]} onPress={handleSave} disabled={saving}>
                            {saving ? <ActivityIndicator color="#fff" /> : (
                                <>
                                    <Save size={20} color="#fff" style={{ marginRight: 8 }} />
                                    <Text style={styles.saveButtonText}>Save Changes</Text>
                                </>
                            )}
                        </TouchableOpacity>

                    </ScrollView>
                </View>
            </Modal>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingVertical: 10,
    },
    backButton: {
        padding: 8,
        backgroundColor: 'rgba(255,255,255,0.2)',
        borderRadius: 20,
    },
    headerTitle: {
        color: 'rgba(255,255,255,0.6)',
        fontWeight: 'bold',
        letterSpacing: 1,
        fontSize: 12,
    },
    profileSection: {
        alignItems: 'center',
        marginTop: 20,
        marginBottom: 40,
    },
    avatarContainer: {
        width: 100,
        height: 100,
        borderRadius: 50,
        backgroundColor: '#FFFFFF',
        justifyContent: 'center',
        alignItems: 'center',
        marginBottom: 16,
    },
    avatar: {
        fontSize: 50,
    },
    name: {
        fontSize: 32,
        fontWeight: '800',
        color: '#FFFFFF',
        marginBottom: 8,
    },
    badge: {
        backgroundColor: 'rgba(255,255,255,0.3)',
        paddingHorizontal: 16,
        paddingVertical: 6,
        borderRadius: 16,
    },
    badgeText: {
        color: '#FFFFFF',
        fontWeight: 'bold',
        fontSize: 12,
        letterSpacing: 1,
    },
    contentCard: {
        flex: 1,
        backgroundColor: '#FFFFFF',
        borderTopLeftRadius: 32,
        borderTopRightRadius: 32,
        padding: 24,
        minHeight: 500,
    },
    bioCard: {
        backgroundColor: '#F1F5F9',
        borderRadius: 16,
        padding: 16,
        marginBottom: 20,
    },
    bioLabel: {
        fontSize: 10,
        fontWeight: 'bold',
        color: '#64748B',
        marginBottom: 4,
        letterSpacing: 0.5,
    },
    bioText: {
        fontSize: 14,
        color: '#334155',
        lineHeight: 20,
    },
    vibeCard: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        backgroundColor: '#F8F9FA',
        borderRadius: 24,
        padding: 24,
        marginBottom: 32,
        borderWidth: 1,
        borderColor: '#F0F0F0',
    },
    vibeLabel: {
        fontSize: 12,
        color: '#9E9E9E',
        fontWeight: 'bold',
        letterSpacing: 1,
        marginBottom: 8,
    },
    vibeScore: {
        fontSize: 32,
        fontWeight: '900',
        color: '#0D0D26',
    },
    heartContainer: {
        width: 48,
        height: 48,
        borderRadius: 24,
        justifyContent: 'center',
        alignItems: 'center',
    },
    logHeader: {
        fontSize: 12,
        color: '#9E9E9E',
        fontWeight: 'bold',
        letterSpacing: 1,
        marginBottom: 30,
    },
    timelineItem: {
        flexDirection: 'row',
        marginBottom: 24,
    },
    timelineLeft: {
        width: 80, // Increased width
        alignItems: 'flex-end',
        marginRight: 16,
    },
    dateText: {
        fontSize: 12,
        fontWeight: '700',
        color: '#9E9E9E',
        textTransform: 'uppercase',
        marginBottom: 4,
        textAlign: 'right',
    },
    timelineDot: {
        width: 10,
        height: 10,
        borderRadius: 5,
        zIndex: 1,
        position: 'absolute',
        right: -5, // Center on the line (implied line position)
        top: 4,
    },
    timelineLine: {
        position: 'absolute',
        top: 14,
        bottom: -24,
        right: -1, // Align with dot center
        width: 2,
        backgroundColor: '#F0F0F0',
    },
    interactionCard: {
        flex: 1,
        backgroundColor: '#FFFFFF',
        borderRadius: 16,
        borderWidth: 1,
        borderColor: '#F0F0F0',
        padding: 16,
        marginTop: -6,
    },
    interactionText: {
        fontSize: 16,
        color: '#0D0D26',
        lineHeight: 22,
        marginBottom: 12,
    },
    verificationRow: {
        flexDirection: 'row',
        alignItems: 'center',
        borderTopWidth: 1,
        borderTopColor: '#F0F0F0',
        paddingTop: 8,
    },
    verificationText: {
        fontSize: 10,
        color: '#9E9E9E',
        fontWeight: '700',
        letterSpacing: 0.5,
    },
    emptyText: {
        color: '#9CA3AF',
        fontSize: 14,
        fontStyle: 'italic',
    },
    // Modal Styles
    modalContainer: {
        flex: 1,
        backgroundColor: '#fff',
    },
    modalHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        padding: 20,
        borderBottomWidth: 1,
        borderBottomColor: '#F1F5F9',
    },
    modalTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        color: '#0F172A',
    },
    modalContent: {
        padding: 20,
    },
    inputGroup: {
        marginBottom: 20,
    },
    label: {
        fontSize: 14,
        fontWeight: '600',
        color: '#64748B',
        marginBottom: 8,
    },
    input: {
        backgroundColor: '#F8FAFC',
        padding: 12,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#E2E8F0',
        fontSize: 16,
    },
    textAreaContainer: {
        flexDirection: 'row',
        backgroundColor: '#F8FAFC',
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#E2E8F0',
    },
    textArea: {
        flex: 1,
        padding: 12,
        fontSize: 16,
        minHeight: 100,
        textAlignVertical: 'top',
    },
    micButton: {
        padding: 12,
        justifyContent: 'flex-end',
    },
    helperText: {
        fontSize: 12,
        color: '#94A3B8',
        marginTop: 6,
    },
    row: {
        flexDirection: 'row',
    },
    sectionHeader: {
        fontSize: 18,
        fontWeight: '700',
        color: '#0F172A',
        marginTop: 10,
        marginBottom: 20,
    },
    pillContainer: {
        flexDirection: 'row',
        flexWrap: 'wrap',
        gap: 8,
    },
    pill: {
        paddingHorizontal: 16,
        paddingVertical: 8,
        borderRadius: 20,
        backgroundColor: '#F1F5F9',
        borderWidth: 1,
        borderColor: '#E2E8F0',
    },
    activePill: {
        backgroundColor: theme.colors.primary,
        borderColor: theme.colors.primary,
    },
    pillText: {
        fontSize: 14,
        color: '#64748B',
        fontWeight: '500',
    },
    activePillText: {
        color: '#fff',
    },
    switchRow: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        backgroundColor: '#F8FAFC',
        padding: 8,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: '#E2E8F0',
        height: 50,
    },
    switchLabel: {
        fontSize: 14,
        color: '#0F172A',
        fontWeight: '600',
        marginLeft: 8,
    },
    saveButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
        borderRadius: 16,
        backgroundColor: '#000',
    },
    saveButtonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: '700',
    }
});
