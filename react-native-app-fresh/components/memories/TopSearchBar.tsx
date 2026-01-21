import React from 'react';
import { View, TextInput, StyleSheet, ViewStyle } from 'react-native';
import { Search } from 'lucide-react-native';
import { theme } from '../../constants/theme';

interface TopSearchBarProps {
    placeholder?: string;
    containerStyle?: ViewStyle;
    value?: string;
    onChangeText?: (text: string) => void;
}

export default function TopSearchBar({
    placeholder = "Search...",
    containerStyle,
    value,
    onChangeText
}: TopSearchBarProps) {
    return (
        <View style={[styles.container, containerStyle]}>
            <Search size={20} color={theme.colors.text.secondary} style={styles.icon} />
            <TextInput
                style={styles.input}
                placeholder={placeholder}
                placeholderTextColor={theme.colors.text.tertiary}
                value={value}
                onChangeText={onChangeText}
            />
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#F8F9FE', // Light background as seen in screens
        borderRadius: 24,
        paddingHorizontal: 16,
        paddingVertical: 12, // Taller to match screenshots
        marginHorizontal: 16,
        marginVertical: 12,
        borderWidth: 1,
        borderColor: '#EEEFFF',
    },
    icon: {
        marginRight: 10,
    },
    input: {
        flex: 1,
        fontSize: 16,
        color: theme.colors.text.primary,
        fontWeight: '500',
    },
});
