import React, { useState, useCallback } from 'react';
import {
    StyleSheet,
    View,
    Text,
    ScrollView,
    TextInput,
    TouchableOpacity,
    Alert,
    Modal,
    KeyboardAvoidingView,
    Platform,
    RefreshControl,
    Image // Import Image
} from 'react-native';
import { JournalEntry, Mood, Attachment, Vibe } from '../types';
import { getDiaryEntries, saveDiaryEntry } from '../services/database';
import { useNavigation, useFocusEffect, useRoute } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { registerForPushNotificationsAsync } from '../services/notificationService';
import { NativeAudioRecorder } from '../components/NativeAudioRecorder';
import { DiaryCard } from '../components/diary/DiaryCard';
import { VibeCheck } from '../components/diary/VibeCheck';
import * as ImagePicker from 'expo-image-picker';
import { useAuth } from '../contexts/AuthContext';

export default function DiaryScreen() {
    const { user } = useAuth();
    const insets = useSafeAreaInsets();
    const navigation = useNavigation<any>();
    const route = useRoute<any>();
    const [entries, setEntries] = useState<JournalEntry[]>([]);
    const [loading, setLoading] = useState(false);
    const [searchQuery, setSearchQuery] = useState('');

    // Editor State
    const [showEditor, setShowEditor] = useState(false);
    const [title, setTitle] = useState('');
    const [currentEntry, setCurrentEntry] = useState<string>('');
    const [currentVibe, setCurrentVibe] = useState<Vibe | undefined>(undefined);
    const [selectedMood, setSelectedMood] = useState<Mood>(Mood.NEUTRAL); // Kept for fallback/compat
    const [currentAttachments, setCurrentAttachments] = useState<Attachment[]>([]);
    const [editingId, setEditingId] = useState<string | null>(null);

    // Recorder State
    const [showRecorder, setShowRecorder] = useState(false);

    useFocusEffect(
        useCallback(() => {
            if (user) {
                loadEntries();
                registerForPushNotificationsAsync();
            }
        }, [user])
    );

    // Effect to check for "Edit" request from Details screen or "New" from Feed
    useFocusEffect(
        useCallback(() => {
            if (user) {
                if (route.params?.openEditorForId) {
                    const idToEdit = route.params.openEditorForId;
                    // Clear the param immediately
                    navigation.setParams({ openEditorForId: undefined });

                    // Find entry and open editor
                    getDiaryEntries(user.id).then(allEntries => {
                        const entry = allEntries.find(e => e.id === idToEdit);
                        if (entry) {
                            openEditor(entry);
                        }
                    });
                } else if (route.params?.openNewEntry) {
                    // Clear param
                    navigation.setParams({ openNewEntry: undefined });
                    // Open empty editor
                    openEditor();
                }
            }
        }, [route.params?.openEditorForId, route.params?.openNewEntry, user])
    );

    const loadEntries = async () => {
        if (!user) return;
        try {
            setLoading(true);
            const data = await getDiaryEntries(user.id);
            // Sort by date desc
            const sorted = data.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
            setEntries(sorted);
        } catch (error) {
            console.error('Failed to load entries', error);
        } finally {
            setLoading(false);
        }
    };

    // Helper to map Vibe to Mood enum for compatibility
    const determineMoodFromVibe = (vibe: Vibe): Mood => {
        if (vibe.positivity > 0.2) return Mood.GOOD;
        if (vibe.positivity > 0.6 && vibe.energy > 0) return Mood.GREAT;
        if (vibe.energy < -0.2 && vibe.positivity < 0) return Mood.BAD;
        if (vibe.positivity < -0.2 && vibe.energy > 0) return Mood.STRESSED;
        return Mood.NEUTRAL;
    };

    const handleSave = async () => {
        if (!user) return;
        if (!currentEntry.trim() && !title.trim() && currentAttachments.length === 0) {
            Alert.alert('Error', 'Please write something or add a recording');
            return;
        }

        try {
            setLoading(true);
            const newEntry: JournalEntry = {
                id: editingId || Date.now().toString(),
                content: title ? `<h1>${title}</h1>\n${currentEntry}` : currentEntry,
                mood: currentVibe ? determineMoodFromVibe(currentVibe) : selectedMood,
                vibe: currentVibe,
                date: editingId ? (entries.find(e => e.id === editingId)?.date || new Date().toISOString()) : new Date().toISOString(),
                tags: [],
                attachments: currentAttachments,
                includeInFeed: true,
                type: 'text',
                synced: false
            };

            const success = await saveDiaryEntry(user.id, newEntry);

            if (success) {
                setTitle('');
                setCurrentEntry('');
                setSelectedMood(Mood.NEUTRAL);
                setCurrentVibe(undefined);
                setCurrentAttachments([]);
                setEditingId(null);
                setShowEditor(false);
                loadEntries();
            } else {
                Alert.alert('Error', 'Failed to save entry to local database.');
            }
        } catch (error: any) {
            console.error('Save error:', error);
            Alert.alert('Error', `Failed to save entry: ${error.message}`);
        } finally {
            setLoading(false);
        }
    };

    const openEditor = (entry?: JournalEntry) => {
        if (entry) {
            setEditingId(entry.id);
            // Extract title if present (simple html tag check or split)
            const parts = entry.content.split('\n');
            if (parts[0].startsWith('<h1>') && parts[0].endsWith('</h1>')) {
                setTitle(parts[0].replace('<h1>', '').replace('</h1>', ''));
                setCurrentEntry(parts.slice(1).join('\n'));
            } else {
                setTitle('');
                setCurrentEntry(entry.content);
            }
            setSelectedMood(entry.mood);
            setCurrentVibe(entry.vibe);
            setCurrentAttachments(entry.attachments || []);
        } else {
            setEditingId(null);
            setTitle('');
            setCurrentEntry('');
            setSelectedMood(Mood.NEUTRAL);
            setCurrentVibe(undefined);
            setCurrentAttachments([]);
        }
        setShowEditor(true);
    };

    const handleTranscription = (text: string) => {
        setCurrentEntry(prev => {
            const separator = prev.trim() ? '\n\n' : '';
            return prev + separator + text;
        });
    };

    const pickImage = async () => {
        try {
            const result = await ImagePicker.launchImageLibraryAsync({
                mediaTypes: ImagePicker.MediaTypeOptions.Images,
                allowsEditing: false, // Disabled due to Android native cropper UI issues (missing Done button)
                aspect: [4, 3],
                quality: 0.5,
                base64: true,
            });

            if (!result.canceled && result.assets && result.assets.length > 0) {
                const asset = result.assets[0];
                const uri = asset.uri;
                // For web/saving, we might prefer base64, but for local file rendering URI is often better. 
                // However, to persist across reboots, we need to save the file or base64. 
                // Let's use base64 data URI if available for simplicity in SQLite, or rely on cache URI (risky).
                // Best practice: move to app document directory. For now using generic URI/Base64.

                const newAttachment: Attachment = {
                    id: Date.now().toString(),
                    type: 'image',
                    url: asset.base64 ? `data:image/jpeg;base64,${asset.base64}` : uri,
                    name: `Image ${new Date().toLocaleTimeString()}`,
                };
                setCurrentAttachments(prev => [...prev, newAttachment]);
            }
        } catch (e) {
            Alert.alert('Error', 'Failed to pick image');
        }
    };

    const handleAudioSaved = (audioData: { url: string; name: string; duration: number }) => {
        const newAttachment: Attachment = {
            id: Date.now().toString(),
            type: 'audio',
            url: audioData.url,
            name: audioData.name,
            duration: audioData.duration
        };
        setCurrentAttachments(prev => [...prev, newAttachment]);
    };

    const stripHtml = (html: string) => {
        if (!html) return '';
        return html.replace(/<[^>]*>?/gm, '');
    };

    const filteredEntries = entries.filter(entry =>
        stripHtml(entry.content).toLowerCase().includes(searchQuery.toLowerCase())
    );

    // Helper to get emoji for mood
    const getMoodEmoji = (mood: Mood) => {
        switch (mood) {
            case Mood.GREAT: return '🤩';
            case Mood.GOOD: return '🙂';
            case Mood.NEUTRAL: return '😐';
            case Mood.STRESSED: return '😫';
            case Mood.BAD: return '😢';
            default: return '😐';
        }
    };

    return (
        <View style={[styles.container, { paddingTop: insets.top }]}>
            {/* Design-Matched Header */}
            <View style={styles.header}>
                <View>
                    <Text style={styles.headerTitle}>My Diary</Text>
                    <View style={styles.secureBadge}>
                        <Ionicons name="lock-closed-outline" size={12} color="#64748B" />
                        <Text style={styles.headerSubtitle}>Private & Secure</Text>
                    </View>
                </View>
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
                    <TouchableOpacity
                        style={styles.iconButton}
                        onPress={() => navigation.navigate('Settings')} // Or search toggle
                    >
                        <Ionicons name="search-outline" size={24} color="#1E293B" />
                    </TouchableOpacity>
                    <TouchableOpacity
                        style={[styles.iconButton, styles.addButton]}
                        onPress={() => openEditor()}
                    >
                        <Ionicons name="add" size={28} color="#fff" />
                    </TouchableOpacity>
                </View>
            </View>

            {/* Scrollable Content */}
            <ScrollView
                style={styles.scrollView}
                contentContainerStyle={styles.scrollContent}
                refreshControl={<RefreshControl refreshing={loading} onRefresh={loadEntries} />}
            >
                {filteredEntries.map((entry) => (
                    <DiaryCard
                        key={entry.id}
                        entry={entry}
                        onPress={(e) => navigation.navigate('DiaryDetail', { entry: e })}
                        onLongPress={openEditor}
                    />
                ))}

                {filteredEntries.length === 0 && !loading && (
                    <View style={styles.emptyState}>
                        <Text style={styles.emptyStateText}>No memories yet. Start writing!</Text>
                    </View>
                )}
            </ScrollView>

            {/* NEW Editor Modal */}
            <Modal
                visible={showEditor}
                animationType="slide"
                presentationStyle="pageSheet"
                onRequestClose={() => setShowEditor(false)}
            >
                <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.modalContainer}>
                    <View style={styles.modalHeader}>
                        <TouchableOpacity onPress={() => setShowEditor(false)} style={styles.modalHeaderBtn}>
                            <Ionicons name="close" size={24} color="#64748B" />
                        </TouchableOpacity>

                        <Text style={styles.dateHeader}>
                            <Ionicons name="calendar-outline" size={14} color="#64748B" /> {new Date().toLocaleDateString('en-US', { day: 'numeric', month: 'short' }).toUpperCase()}
                        </Text>

                        <TouchableOpacity onPress={handleSave} disabled={loading} style={styles.savePill}>
                            <Text style={styles.modalSave}>Save</Text>
                        </TouchableOpacity>
                    </View>

                    <ScrollView style={styles.modalContent} contentContainerStyle={{ paddingBottom: 100 }}>
                        <TextInput
                            style={styles.titleInput}
                            placeholder="Title your day..."
                            placeholderTextColor="#CBD5E1"
                            value={title}
                            onChangeText={setTitle}
                        />

                        <TextInput
                            style={styles.editorInput}
                            placeholder="What happened today?"
                            placeholderTextColor="#9CA3AF"
                            multiline
                            scrollEnabled={false}
                            value={currentEntry}
                            onChangeText={setCurrentEntry}
                            textAlignVertical="top"
                        />

                        <View style={{ height: 20 }} />

                        {/* VIBE CHECK Component */}
                        {/* VIBE CHECK Component - Temporarily hidden as per user request */}
                        {/* <VibeCheck
                            initialVibe={currentVibe}
                            onVibeChange={(v) => {
                                setCurrentVibe(v);
                                setSelectedMood(determineMoodFromVibe(v));
                            }}
                        /> */}
                        <View style={{ height: 20 }} />

                        {currentAttachments.length > 0 && (
                            <View style={styles.attachmentsList}>
                                {currentAttachments.map((att, idx) => (
                                    <View key={idx} style={styles.attachmentItem}>
                                        {att.type === 'image' ? (
                                            <Image
                                                source={{ uri: att.url }}
                                                style={styles.attachmentPreview}
                                            />
                                        ) : (
                                            <View style={styles.audioPreview}>
                                                <Ionicons name="mic" size={20} color="#fff" />
                                            </View>
                                        )}

                                        <View style={styles.attachmentInfo}>
                                            <Text style={styles.attachmentName} numberOfLines={1}>{att.name}</Text>
                                            {att.type === 'audio' && (
                                                <Text style={styles.attachmentMeta}>{Math.round(att.duration || 0)}s</Text>
                                            )}
                                        </View>

                                        <TouchableOpacity
                                            onPress={() => {
                                                setCurrentAttachments(prev => prev.filter((_, i) => i !== idx));
                                            }}
                                            style={styles.removeAttachmentBtn}
                                        >
                                            <Ionicons name="close-circle" size={20} color="#94A3B8" />
                                        </TouchableOpacity>
                                    </View>
                                ))}
                            </View>
                        )}
                    </ScrollView>

                    <View style={styles.floatingBar}>
                        <TouchableOpacity
                            style={styles.floatingButton}
                            onPress={() => setShowRecorder(true)}
                        >
                            <Ionicons name="mic-outline" size={24} color="#1E293B" />
                            <Text style={styles.floatingButtonText}>Audio Note</Text>
                        </TouchableOpacity>

                        <TouchableOpacity
                            style={[styles.floatingButton, { width: 48, flex: 0 }]}
                            onPress={pickImage}
                        >
                            <Ionicons name="image-outline" size={24} color="#94A3B8" />
                        </TouchableOpacity>
                    </View>
                </KeyboardAvoidingView>
                <NativeAudioRecorder
                    visible={showRecorder}
                    onClose={() => setShowRecorder(false)}
                    onTranscriptionComplete={handleTranscription}
                    onAudioSaved={handleAudioSaved}
                />
            </Modal>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#F8FAFC', // Slightly gray background for the app
    },
    header: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 24,
        paddingTop: 10,
        paddingBottom: 20,
    },
    headerTitle: {
        fontSize: 32,
        fontWeight: '900',
        color: '#0F172A',
        letterSpacing: -1,
        marginBottom: 4,
        fontFamily: Platform.OS === 'ios' ? 'System' : 'Roboto',
    },
    secureBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 4,
    },
    headerSubtitle: {
        fontSize: 13,
        fontWeight: '600',
        color: '#64748B',
    },
    iconButton: {
        width: 48,
        height: 48,
        borderRadius: 24,
        backgroundColor: '#F1F5F9',
        justifyContent: 'center',
        alignItems: 'center',
    },
    addButton: {
        backgroundColor: '#0F172A', // Dark Add button
    },
    scrollView: {
        flex: 1,
    },
    scrollContent: {
        paddingHorizontal: 20,
        paddingBottom: 100, // Increased padding to avoid overlap with bottom tab bar
    },
    emptyState: {
        padding: 40,
        alignItems: 'center',
    },
    emptyStateText: {
        color: '#94A3B8',
        fontSize: 16,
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
        paddingHorizontal: 20,
        paddingVertical: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#F8FAFC'
    },
    modalHeaderBtn: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: '#F8FAFC',
        justifyContent: 'center',
        alignItems: 'center'
    },
    dateHeader: {
        fontSize: 12,
        fontWeight: '700',
        color: '#94A3B8',
        letterSpacing: 1
    },
    savePill: {
        backgroundColor: '#F1F5F9',
        paddingHorizontal: 20,
        paddingVertical: 10,
        borderRadius: 20,
    },
    modalSave: {
        color: '#94A3B8',
        fontSize: 15,
        fontWeight: '700',
    },
    modalContent: {
        flex: 1,
        paddingHorizontal: 24,
    },
    titleInput: {
        fontSize: 32,
        fontWeight: '900',
        color: '#CBD5E1', // Placeholder color logic needs to be dynamic if value present? No, standard RN behavior works
        marginTop: 20,
        marginBottom: 10,
        fontFamily: Platform.OS === 'ios' ? 'System' : 'Roboto',
    },
    editorInput: {
        fontSize: 18,
        color: '#475569',
        lineHeight: 28,
        minHeight: 100,
        textAlignVertical: 'top',
    },
    floatingBar: {
        position: 'absolute',
        bottom: 30,
        left: 20,
        right: 20,
        flexDirection: 'row',
        gap: 12
    },
    floatingButton: {
        flex: 1,
        height: 56,
        backgroundColor: '#F8FAFC',
        borderRadius: 28,
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        // Shadow
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 2
    },
    floatingButtonText: {
        fontSize: 16,
        fontWeight: '600',
        color: '#334155'
    },
    attachmentsList: {
        paddingBottom: 20,
    },
    attachmentItem: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F8FAFC',
        padding: 8,
        borderRadius: 12,
        marginBottom: 8,
        borderWidth: 1,
        borderColor: '#E2E8F0',
    },
    attachmentPreview: {
        width: 48,
        height: 48,
        borderRadius: 8,
        backgroundColor: '#E2E8F0',
    },
    audioPreview: {
        width: 48,
        height: 48,
        borderRadius: 8,
        backgroundColor: '#6366F1',
        alignItems: 'center',
        justifyContent: 'center',
    },
    attachmentInfo: {
        flex: 1,
        marginLeft: 12,
    },
    attachmentName: {
        fontSize: 14,
        fontWeight: '500',
        color: '#334155',
        marginBottom: 2
    },
    attachmentMeta: {
        fontSize: 12,
        color: '#94A3B8',
    },
    removeAttachmentBtn: {
        padding: 4,
    }
});
