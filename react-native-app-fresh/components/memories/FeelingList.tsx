import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, ScrollView, TouchableOpacity } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Search, Bell } from 'lucide-react-native';
import { getThemeColors } from '../../utils/themeHelpers';

export default function FeelingList({ feelings }: { feelings: any[] }) {
    const navigation = useNavigation<any>();
    const [searchTerm, setSearchTerm] = useState('');

    const filtered = feelings.filter(f =>
        f.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const hasUnread = feelings.some(f => f.hasUnread);

    return (
        <View style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <View style={styles.headerTop}>
                    <View>
                        <Text style={styles.headerTitle}>MoodFlow</Text>
                        <Text style={styles.headerSubtitle}>What's the vibe today?</Text>
                    </View>
                    <View style={styles.bellButton}>
                        <Bell size={24} color="#4b5563" />
                    </View>
                </View>

                {/* Search */}
                <View style={styles.searchContainer}>
                    <Search size={20} color="#9ca3af" style={styles.searchIcon} />
                    <TextInput
                        style={styles.searchInput}
                        placeholder="Search feelings..."
                        placeholderTextColor="#9ca3af"
                        value={searchTerm}
                        onChangeText={setSearchTerm}
                    />
                </View>
            </View>

            {/* List */}
            <ScrollView style={styles.scrollView} contentContainerStyle={{ paddingBottom: 100, paddingHorizontal: 20 }}>
                {hasUnread && !searchTerm && (
                    <View style={styles.sectionLabel}>
                        <View style={styles.activeDot} />
                        <Text style={styles.sectionLabelText}>New Updates</Text>
                    </View>
                )}

                <View style={styles.grid}>
                    {filtered.map((feeling) => {
                        const theme = getThemeColors(feeling.themeColor || 'violet');
                        const emoji = feeling.emoji || (/\p{Emoji}/u.test(feeling.name) ? feeling.name.split(' ')[0] : '✨');
                        const name = feeling.name.replace(emoji, '').trim();

                        return (
                            <TouchableOpacity
                                key={feeling.id}
                                style={[styles.card, { backgroundColor: theme.light, borderColor: theme.border }]}
                                onPress={() => navigation.navigate('FeelingDetail', { entity: feeling })}
                                activeOpacity={0.9}
                            >
                                {feeling.hasUnread && (
                                    <View style={styles.unreadBadge}>
                                        <Text style={styles.unreadText}>NEW MEMORY</Text>
                                    </View>
                                )}

                                <View style={styles.cardContent}>
                                    <View style={styles.iconContainer}>
                                        <Text style={styles.emoji}>{emoji}</Text>
                                    </View>

                                    <View style={{ flex: 1 }}>
                                        <View style={styles.cardHeader}>
                                            <Text style={styles.cardTitle}>{name}</Text>
                                            <Text style={styles.cardDate}>{feeling.lastSeen || 'Recently'}</Text>
                                        </View>
                                        <Text style={styles.cardDesc} numberOfLines={1}>{feeling.description || 'No context yet'}</Text>
                                    </View>
                                </View>

                                {/* Progress Bar Visual */}
                                <View style={styles.progressContainer}>
                                    <View style={[styles.progressBar, { width: `${(feeling.intensity || 5) * 10}%` }]} />
                                </View>
                            </TouchableOpacity>
                        );
                    })}
                </View>
            </ScrollView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#fff',
    },
    header: {
        paddingHorizontal: 24,
        paddingTop: 10,
        paddingBottom: 16,
        backgroundColor: 'rgba(255,255,255,0.9)',
    },
    headerTop: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 24,
    },
    headerTitle: {
        fontSize: 30,
        fontWeight: '800',
        color: '#111827',
        letterSpacing: -0.5,
    },
    headerSubtitle: {
        fontSize: 14,
        fontWeight: '500',
        color: '#9ca3af',
    },
    bellButton: {
        padding: 8,
        borderRadius: 20,
        backgroundColor: '#f9fafb',
        borderWidth: 1,
        borderColor: '#f3f4f6',
    },
    searchContainer: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#f9fafb',
        borderWidth: 1,
        borderColor: '#f3f4f6',
        borderRadius: 20,
        paddingHorizontal: 16,
        height: 56,
    },
    searchIcon: {
        marginRight: 12,
    },
    searchInput: {
        flex: 1,
        fontSize: 16,
        fontWeight: '500',
        color: '#111827',
    },
    scrollView: {
        flex: 1,
    },
    sectionLabel: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 16,
        paddingTop: 8,
    },
    activeDot: {
        width: 8,
        height: 8,
        borderRadius: 4,
        backgroundColor: '#8b5cf6', // violet-500
        marginRight: 8,
    },
    sectionLabelText: {
        fontSize: 12,
        fontWeight: '700',
        textTransform: 'uppercase',
        color: '#9ca3af',
        letterSpacing: 1,
    },
    grid: {
        gap: 16,
    },
    card: {
        padding: 20,
        borderRadius: 28,
        borderWidth: 1,
    },
    unreadBadge: {
        position: 'absolute',
        top: -10,
        right: -10,
        backgroundColor: '#7c3aed',
        paddingHorizontal: 12,
        paddingVertical: 4,
        borderRadius: 12,
        borderWidth: 2,
        borderColor: '#fff',
        zIndex: 10,
    },
    unreadText: {
        color: '#fff',
        fontSize: 10,
        fontWeight: '700',
    },
    cardContent: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 20,
    },
    iconContainer: {
        width: 64,
        height: 64,
        borderRadius: 20,
        backgroundColor: '#fff',
        alignItems: 'center',
        justifyContent: 'center',
        borderWidth: 1,
        borderColor: 'rgba(255,255,255,0.5)',
    },
    emoji: {
        fontSize: 32,
    },
    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 4,
    },
    cardTitle: {
        fontSize: 20,
        fontWeight: '700',
        color: '#111827',
    },
    cardDate: {
        fontSize: 12,
        fontWeight: '600',
        color: '#9ca3af',
    },
    cardDesc: {
        fontSize: 14,
        fontWeight: '500',
        color: '#6b7280',
        opacity: 0.8,
    },
    progressContainer: {
        height: 6,
        backgroundColor: 'rgba(0,0,0,0.05)',
        borderRadius: 3,
        marginTop: 20,
        overflow: 'hidden',
    },
    progressBar: {
        height: '100%',
        backgroundColor: 'rgba(17,24,39,0.2)', // gray-900/20
        borderRadius: 3,
    },
});
