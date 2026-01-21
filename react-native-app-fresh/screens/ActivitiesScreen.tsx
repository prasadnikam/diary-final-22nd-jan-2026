import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView } from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import TopSearchBar from '../components/memories/TopSearchBar';
import ActivityCard from '../components/memories/ActivityCard';
import { getEntitiesByType, saveEntity } from '../services/database';
import { v4 as uuidv4 } from 'uuid';
import { Ionicons } from '@expo/vector-icons';
import { Modal, TextInput, TouchableOpacity, Alert } from 'react-native';

import { getActivityColor } from '../constants/aesthetics';
import { theme } from '../constants/theme';

// Helper for relative time
const getTimeAgo = (dateString: string | null) => {
    if (!dateString) return 'Never';
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = now.getTime() - date.getTime();
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));

    if (diffHours < 1) return 'Just now';
    if (diffHours < 24) return `${diffHours} hours ago`;
    if (diffHours < 48) return 'Yesterday';
    return date.toLocaleDateString();
};

import { useAuth } from '../contexts/AuthContext';

export default function ActivitiesScreen() {
    const { user } = useAuth();
    const navigation = useNavigation();
    const [activities, setActivities] = useState<any[]>([]);

    // Modal State
    const [modalVisible, setModalVisible] = useState(false);
    const [eventName, setEventName] = useState('');
    const [eventCategory, setEventCategory] = useState('');

    useFocusEffect(
        useCallback(() => {
            if (user) {
                loadActivities();
            }
        }, [user])
    );

    const loadActivities = async () => {
        if (!user) return;
        const data = await getEntitiesByType(user.id, 'EVENT');
        const formatted = data.map((item: any) => {
            const aesthetic = getActivityColor(item.name);
            return {
                id: item.id,
                name: item.name,
                count: item.count || 1,
                lastActive: getTimeAgo(item.lastSeen),
                emoji: '⚡', // Default event emoji, could be improved
                colors: aesthetic.colors,
                streak: (item.count || 0) > 3,
                themeColor: aesthetic.accent // Use accent color from palette
            };
        });
        setActivities(formatted);
    };

    const handleAddEvent = async () => {
        if (!user || !eventName.trim()) return;

        const newEvent = {
            id: uuidv4(),
            name: eventName.trim(),
            type: 'EVENT',
            category: eventCategory || 'General',
            accumulated_context: `Category: ${eventCategory || 'Manual Entry'}`,
        };

        const success = await saveEntity(user.id, newEvent);
        if (success) {
            setModalVisible(false);
            setEventName('');
            setEventCategory('');
            loadActivities();
            Alert.alert('Success', 'Event added!');
        } else {
            Alert.alert('Error', 'Failed to add event');
        }
    };

    return (
        <View style={styles.container}>
            <ScrollView contentContainerStyle={{ paddingBottom: 100 }}>
                <View style={styles.header}>
                    <Text style={styles.title}>Activities</Text>
                    <Text style={styles.subtitle}>What have you been up to?</Text>
                </View>

                <TopSearchBar placeholder="Search activities..." />

                {activities.length > 0 && (
                    <View style={styles.sectionHeader}>
                        <View style={styles.dot} />
                        <Text style={styles.sectionTitle}>RECENTLY ACTIVE</Text>
                    </View>
                )}

                <View style={{ paddingHorizontal: 16 }}>
                    {activities.length === 0 ? (
                        <Text style={styles.emptyText}>No activities recorded yet. Add one!</Text>
                    ) : (
                        activities.map((item) => (
                            <View key={item.id} style={styles.cardWrapper}>
                                <ActivityCard
                                    {...item}
                                    colors={item.colors}
                                    onPress={() => (navigation as any).navigate('EventDetail', item as any)}
                                />
                            </View>
                        ))
                    )}
                </View>
            </ScrollView>

            {/* FAB for Adding Event */}
            <TouchableOpacity
                style={styles.fab}
                onPress={() => setModalVisible(true)}
            >
                <Ionicons name="add" size={30} color="white" />
            </TouchableOpacity>

            {/* Add Event Modal */}
            <Modal
                visible={modalVisible}
                animationType="slide"
                transparent={true}
                onRequestClose={() => setModalVisible(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <Text style={styles.modalTitle}>Add New Event</Text>

                        <TextInput
                            style={styles.input}
                            placeholder="Activity Name (e.g. Gym, Reading)"
                            value={eventName}
                            onChangeText={setEventName}
                        />
                        <TextInput
                            style={styles.input}
                            placeholder="Category (Optional)"
                            value={eventCategory}
                            onChangeText={setEventCategory}
                        />

                        <View style={styles.modalButtons}>
                            <TouchableOpacity
                                style={[styles.modalButton, styles.cancelButton]}
                                onPress={() => setModalVisible(false)}
                            >
                                <Text style={styles.cancelButtonText}>Cancel</Text>
                            </TouchableOpacity>
                            <TouchableOpacity
                                style={[styles.modalButton, styles.saveButton]}
                                onPress={handleAddEvent}
                            >
                                <Text style={styles.saveButtonText}>Add Event</Text>
                            </TouchableOpacity>
                        </View>
                    </View>
                </View>
            </Modal>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FFFFFF',
    },
    header: {
        paddingHorizontal: 20,
        paddingTop: 20,
        paddingBottom: 10,
    },
    title: {
        fontSize: 32,
        fontWeight: '800',
        color: '#0D0D26',
        letterSpacing: -0.5,
    },
    subtitle: {
        fontSize: 14,
        color: '#95969D',
        marginTop: 4,
        fontWeight: '500',
    },
    sectionHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 20,
        marginBottom: 12,
        marginTop: 10,
    },
    dot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: '#FF9800', // Orange dot
        marginRight: 8,
    },
    sectionTitle: {
        fontSize: 12,
        fontWeight: '700',
        color: '#95969D',
        letterSpacing: 1,
    },
    cardWrapper: {
        marginBottom: 12,
    },
    emptyText: {
        textAlign: 'center',
        marginTop: 40,
        color: '#9CA3AF',
        fontSize: 16,
    },
    fab: {
        position: 'absolute',
        bottom: 30,
        right: 30,
        width: 60,
        height: 60,
        borderRadius: 30,
        backgroundColor: theme.colors.primary,
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 4.65,
        elevation: 8,
    },
    modalOverlay: {
        flex: 1,
        backgroundColor: 'rgba(0,0,0,0.5)',
        justifyContent: 'center',
        alignItems: 'center',
    },
    modalContent: {
        width: '85%',
        backgroundColor: 'white',
        borderRadius: 20,
        padding: 24,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.25,
        shadowRadius: 3.84,
        elevation: 5,
    },
    modalTitle: {
        fontSize: 20,
        fontWeight: 'bold',
        marginBottom: 16,
        color: theme.colors.text.primary,
        textAlign: 'center'
    },
    input: {
        borderWidth: 1,
        borderColor: '#E5E7EB',
        borderRadius: 12,
        padding: 12,
        marginBottom: 12,
        fontSize: 16,
        color: theme.colors.text.primary,
        backgroundColor: '#F9FAFB'
    },
    modalButtons: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: 10,
        gap: 12
    },
    modalButton: {
        flex: 1,
        padding: 14,
        borderRadius: 12,
        alignItems: 'center',
    },
    cancelButton: {
        backgroundColor: '#F3F4F6',
    },
    saveButton: {
        backgroundColor: theme.colors.primary,
    },
    cancelButtonText: {
        color: '#4B5563',
        fontWeight: '600'
    },
    saveButtonText: {
        color: 'white',
        fontWeight: 'bold'
    }
});
