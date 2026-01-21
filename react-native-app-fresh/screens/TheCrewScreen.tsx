import React, { useState, useCallback } from 'react';
import { View, Text, StyleSheet, FlatList } from 'react-native';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import TopSearchBar from '../components/memories/TopSearchBar';
import PersonCard from '../components/memories/PersonCard';
import { getEntitiesByType, getFriends, saveFriend } from '../services/database';
import { FriendProfile } from '../types';
import { v4 as uuidv4 } from 'uuid';
import { Ionicons } from '@expo/vector-icons';
import { Modal, TextInput, TouchableOpacity, Alert, Platform } from 'react-native';

import { getPersonColor } from '../constants/aesthetics';

// Helper to extract relationship from context
const getRelation = (context: string) => {
    if (!context) return 'Friend';
    const match = context.match(/Relationship:\s*([^\n]+)/i);
    return match ? match[1].trim() : 'Friend';
};

const getRelationType = (relation: string) => {
    const r = relation.toLowerCase();
    if (r.includes('best') || r.includes('close')) return 'BESTIE';
    if (r.includes('crush') || r.includes('love')) return 'CRUSH';
    if (r.includes('mom') || r.includes('dad') || r.includes('fam')) return 'FAMILY';
    if (r.includes('work') || r.includes('boss') || r.includes('colleague')) return 'WORK';
    return 'FRIEND';
};

import { ensureSocrates } from '../services/engagementService';
import { useAuth } from '../contexts/AuthContext';
import { theme } from '../constants/theme';

export default function TheCrewScreen() {
    const { user } = useAuth();
    const navigation = useNavigation();
    const [friends, setFriends] = useState<any[]>([]);
    const [modalVisible, setModalVisible] = useState(false);

    // Form State
    const [newName, setNewName] = useState('');
    const [newRelation, setNewRelation] = useState('');
    const [newBio, setNewBio] = useState('');

    useFocusEffect(
        useCallback(() => {
            if (user) {
                loadFriends();
            }
        }, [user])
    );

    const loadFriends = async () => {
        if (!user) return;

        // Ensure Socrates exists every time we load the crew
        await ensureSocrates(user.id);

        // Load BOTH system/manual friends AND extracted entities
        const [manualFriends, extractedEntities] = await Promise.all([
            getFriends(user.id),
            getEntitiesByType(user.id, 'PERSON')
        ]);

        // Map manual friends to display format
        const mappedFriends = manualFriends.map(f => {
            // Apply special styling for Socrates/System friends
            const colors = f.isSystem
                ? ['#F3E8FF', '#D8B4E2'] // Socrates Gradient
                : getPersonColor(f.name).colors;

            return {
                id: f.id,
                name: f.name,
                relation: f.isSystem ? 'AI Companion' : (f.context || 'Manual Entry'),
                emoji: f.avatarUrl ? '🖼️' : (f.isSystem ? '🦉' : '👤'),
                avatarUrl: f.avatarUrl,
                vibeScore: f.isSystem ? 100 : 100,
                relationType: f.isSystem ? 'MENTOR' : 'BESTIE',
                colors: colors,
                isSystem: f.isSystem
            };
        });

        // Map entities
        const mappedEntities = extractedEntities.map((item: any) => {
            const relation = getRelation(item.accumulated_context);
            const aesthetic = getPersonColor(item.name);
            return {
                id: item.id,
                name: item.name,
                relation: relation,
                emoji: '👤',
                vibeScore: Math.min((item.count || 1) * 10 + 50, 100),
                relationType: getRelationType(relation),
                colors: aesthetic.colors,
                isSystem: false
            };
        });

        const manualNames = new Set(mappedFriends.map(f => f.name.toLowerCase()));
        const uniqueEntities = mappedEntities.filter(e => !manualNames.has(e.name.toLowerCase()));

        setFriends([...mappedFriends, ...uniqueEntities]);
    };

    const handleAddFriend = async () => {
        if (!user || !newName.trim()) return;

        const newFriend: FriendProfile = {
            id: uuidv4(),
            name: newName.trim(),
            personality: 'Friendly',
            context: newRelation || 'Friend',
            voiceName: 'Puck',
            age: 0,
            bio: newBio,
            interactionConfig: { frequency: 'SOMETIMES', tone: 'SUPPORTIVE', enabled: true },
            synced: false
        };

        const success = await saveFriend(user.id, newFriend);
        if (success) {
            setModalVisible(false);
            setNewName('');
            setNewRelation('');
            setNewBio('');
            loadFriends();
            Alert.alert('Success', 'Friend added to your crew!');
        } else {
            Alert.alert('Error', 'Failed to add friend');
        }
    };

    return (
        <View style={styles.container}>
            <View style={styles.header}>
                <Text style={styles.title}>The Crew</Text>
                <Text style={styles.subtitle}>Who are you making memories with?</Text>
            </View>

            <TopSearchBar placeholder="Find friends..." />

            {friends.length === 0 ? (
                <Text style={styles.emptyText}>No friends found. Add some or write diary entries!</Text>
            ) : (
                <FlatList
                    data={friends}
                    numColumns={2}
                    keyExtractor={item => item.id}
                    contentContainerStyle={styles.listContainer}
                    renderItem={({ item }) => (
                        <PersonCard
                            name={item.name}
                            relation={item.relation}
                            emoji={item.emoji} // Pass avatarUrl if component supports it, logic here implies emoji
                            vibeScore={item.vibeScore}
                            relationType={item.relationType as any}
                            colors={item.colors}
                            onPress={() => (navigation as any).navigate('PersonDetail', { person: item })}
                        />
                    )}
                />
            )}

            {/* FAB for Adding Friend */}
            <TouchableOpacity
                style={styles.fab}
                onPress={() => setModalVisible(true)}
            >
                <Ionicons name="add" size={30} color="white" />
            </TouchableOpacity>

            {/* Add Friend Modal */}
            <Modal
                visible={modalVisible}
                animationType="slide"
                transparent={true}
                onRequestClose={() => setModalVisible(false)}
            >
                <View style={styles.modalOverlay}>
                    <View style={styles.modalContent}>
                        <Text style={styles.modalTitle}>Add New Friend</Text>

                        <TextInput
                            style={styles.input}
                            placeholder="Name"
                            value={newName}
                            onChangeText={setNewName}
                        />
                        <TextInput
                            style={styles.input}
                            placeholder="Relationship / Context"
                            value={newRelation}
                            onChangeText={setNewRelation}
                        />
                        <TextInput
                            style={styles.input}
                            placeholder="Bio (Optional)"
                            value={newBio}
                            onChangeText={setNewBio}
                            multiline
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
                                onPress={handleAddFriend}
                            >
                                <Text style={styles.saveButtonText}>Add Friend</Text>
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
    listContainer: {
        paddingHorizontal: 10,
        paddingBottom: 100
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
