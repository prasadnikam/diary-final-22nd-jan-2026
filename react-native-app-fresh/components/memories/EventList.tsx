import React, { useState } from 'react';
import { View, Text, StyleSheet, TextInput, ScrollView, TouchableOpacity, Dimensions } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Search, Bell, Flame } from 'lucide-react-native';
import { getThemeColors } from '../../utils/themeHelpers';

export default function EventList({ events }: { events: any[] }) {
    const navigation = useNavigation<any>();
    const [searchTerm, setSearchTerm] = useState('');

    const filtered = events.filter(e =>
        e.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const hasUnread = events.some(e => e.hasUnread);

    return (
        <View style={styles.container}>
            {/* Header */}
            <View style={styles.header}>
                <View style={styles.headerTop}>
                    <View>
                        <Text style={styles.headerTitle}>Activities</Text>
                        <Text style={styles.headerSubtitle}>What have you been up to?</Text>
                    </View>
                    <View style={styles.bellButton}>
                        <Bell size={24} color="#4b5563" />
                    </View>
                </View>

                {/* Search */}
                <View style={[styles.searchContainer, { borderColor: '#fed7aa', backgroundColor: '#fff' }]}>
                    <Search size={20} color="#9ca3af" style={styles.searchIcon} />
                    <TextInput
                        style={styles.searchInput}
                        placeholder="Search activities..."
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
                        <Text style={styles.sectionLabelText}>Recently Active</Text>
                    </View>
                )}

                <View style={styles.list}>
                    {filtered.map((event) => {
                        const theme = getThemeColors(event.themeColor || 'orange');
                        const icon = event.icon || (event.name && /\p{Emoji}/u.test(event.name.split(' ')[0]) ? event.name.split(' ')[0] : '⚡️');
                        const count = event.count || 0;
                        const isHotStreak = count > 10;

                        return (
                            <TouchableOpacity
                                key={event.id}
                                style={[styles.card, { backgroundColor: theme.light, borderColor: theme.border }]}
                                onPress={() => navigation.navigate('EventDetail', { entity: event })}
                                activeOpacity={0.9}
                            >
                                <View style={styles.iconBox}>
                                    <Text style={styles.icon}>{icon}</Text>
                                </View>

                                <View style={{ flex: 1 }}>
                                    <View style={styles.cardHeader}>
                                        <Text style={styles.cardTitle}>{event.name}</Text>
                                        {isHotStreak && (
                                            <View style={styles.streakBadge}>
                                                <Flame size={10} color="#f97316" fill="#f97316" style={{ marginRight: 2 }} />
                                                <Text style={styles.streakText}>HOT STREAK</Text>
                                            </View>
                                        )}
                                    </View>
                                    <View style={styles.metaRow}>
                                        <Text style={styles.metaText}>
                                            <Text style={{ fontWeight: '700', color: '#6b7280' }}>{count}</Text> entries
                                        </Text>
                                        <Text style={styles.metaText}>•</Text>
                                        <Text style={styles.metaText}>Last: {event.lastDone || 'Recently'}</Text>
                                    </View>
                                </View>

                                {event.hasUnread && (
                                    <View style={styles.unreadDot} />
                                )}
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
        borderWidth: 1,
        borderRadius: 20,
        paddingHorizontal: 16,
        height: 56,
        // specifically for orange theme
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
        backgroundColor: '#f97316', // orange-500
        marginRight: 8,
    },
    sectionLabelText: {
        fontSize: 12,
        fontWeight: '700',
        textTransform: 'uppercase',
        color: '#9ca3af',
        letterSpacing: 1,
    },
    list: {
        gap: 12,
    },
    card: {
        flexDirection: 'row',
        alignItems: 'center',
        padding: 16,
        borderRadius: 24,
        borderWidth: 1,
    },
    iconBox: {
        width: 56,
        height: 56,
        borderRadius: 16,
        backgroundColor: '#fff',
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 16,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.05,
        shadowRadius: 4,
        elevation: 2,
    },
    icon: {
        fontSize: 30,
    },
    cardHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginBottom: 4,
    },
    cardTitle: {
        fontSize: 18,
        fontWeight: '700',
        color: '#111827',
    },
    streakBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#ffedd5', // orange-100
        paddingHorizontal: 6,
        paddingVertical: 2,
        borderRadius: 12,
    },
    streakText: {
        fontSize: 9,
        fontWeight: '800',
        color: '#f97316',
        textTransform: 'uppercase',
    },
    metaRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 6,
    },
    metaText: {
        fontSize: 12,
        fontWeight: '500',
        color: '#6b7280',
    },
    unreadDot: {
        position: 'absolute',
        top: 16,
        right: 16,
        width: 10,
        height: 10,
        borderRadius: 5,
        backgroundColor: '#f97316',
    },
});
