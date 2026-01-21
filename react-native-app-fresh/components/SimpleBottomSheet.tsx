import React, { useEffect, useRef } from 'react';
import {
    View,
    Text,
    StyleSheet,
    Modal,
    TouchableOpacity,
    Animated,
    Dimensions,
    TouchableWithoutFeedback,
    SafeAreaView
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';

interface ActionItem {
    text: string;
    icon?: keyof typeof Ionicons.glyphMap;
    onPress: () => void;
    type?: 'default' | 'destructive' | 'cancel';
    subtitle?: string;
}

interface SimpleBottomSheetProps {
    visible: boolean;
    onClose: () => void;
    title?: string;
    actions: ActionItem[];
}

const { height: SCREEN_HEIGHT } = Dimensions.get('window');

export const SimpleBottomSheet: React.FC<SimpleBottomSheetProps> = ({
    visible,
    onClose,
    title,
    actions
}) => {
    const slideAnim = useRef(new Animated.Value(SCREEN_HEIGHT)).current;
    const fadeAnim = useRef(new Animated.Value(0)).current;

    useEffect(() => {
        if (visible) {
            Animated.parallel([
                Animated.timing(slideAnim, {
                    toValue: 0,
                    duration: 300,
                    useNativeDriver: true,
                }),
                Animated.timing(fadeAnim, {
                    toValue: 1,
                    duration: 300,
                    useNativeDriver: true,
                }),
            ]).start();
        } else {
            Animated.parallel([
                Animated.timing(slideAnim, {
                    toValue: SCREEN_HEIGHT,
                    duration: 250,
                    useNativeDriver: true,
                }),
                Animated.timing(fadeAnim, {
                    toValue: 0,
                    duration: 250,
                    useNativeDriver: true,
                }),
            ]).start();
        }
    }, [visible]);

    if (!visible) return null;

    return (
        <Modal
            transparent
            visible={visible}
            animationType="none"
            onRequestClose={onClose}
        >
            <View style={styles.overlay}>
                <TouchableWithoutFeedback onPress={onClose}>
                    <Animated.View style={[styles.backdrop, { opacity: fadeAnim }]} />
                </TouchableWithoutFeedback>

                <Animated.View
                    style={[
                        styles.sheetContainer,
                        { transform: [{ translateY: slideAnim }] }
                    ]}
                >
                    <View style={styles.handle} />

                    {title && (
                        <View style={styles.header}>
                            <Text style={styles.title}>{title}</Text>
                        </View>
                    )}

                    <View style={styles.content}>
                        {actions.map((action, index) => (
                            <TouchableOpacity
                                key={index}
                                style={[
                                    styles.actionButton,
                                    index < actions.length - 1 && styles.actionBorder
                                ]}
                                onPress={() => {
                                    onClose();
                                    // Small delay to allow sheet to close before action triggers if needed
                                    // typically for navigation it's smoother
                                    setTimeout(() => action.onPress(), 100);
                                }}
                            >
                                <View style={styles.actionContent}>
                                    {action.icon && (
                                        <View style={[
                                            styles.iconContainer,
                                            action.type === 'destructive' && styles.destructiveIcon
                                        ]}>
                                            <Ionicons
                                                name={action.icon}
                                                size={22}
                                                color={action.type === 'destructive' ? '#EF4444' : '#374151'}
                                            />
                                        </View>
                                    )}
                                    <View>
                                        <Text style={[
                                            styles.actionText,
                                            action.type === 'destructive' && styles.destructiveText,
                                            action.type === 'cancel' && styles.cancelText
                                        ]}>
                                            {action.text}
                                        </Text>
                                        {action.subtitle && (
                                            <Text style={styles.actionSubtitle}>{action.subtitle}</Text>
                                        )}
                                    </View>
                                </View>
                                <Ionicons name="chevron-forward" size={18} color="#E5E7EB" />
                            </TouchableOpacity>
                        ))}
                    </View>
                    <SafeAreaView />
                </Animated.View>
            </View>
        </Modal>
    );
};

const styles = StyleSheet.create({
    overlay: {
        flex: 1,
        justifyContent: 'flex-end',
    },
    backdrop: {
        ...StyleSheet.absoluteFillObject,
        backgroundColor: 'rgba(0, 0, 0, 0.4)',
    },
    sheetContainer: {
        backgroundColor: '#fff',
        borderTopLeftRadius: 24,
        borderTopRightRadius: 24,
        paddingTop: 12,
        paddingBottom: 24,
        shadowColor: '#000',
        shadowOffset: {
            width: 0,
            height: -4,
        },
        shadowOpacity: 0.1,
        shadowRadius: 12,
        elevation: 10,
    },
    handle: {
        width: 40,
        height: 4,
        backgroundColor: '#E5E7EB',
        borderRadius: 2,
        alignSelf: 'center',
        marginBottom: 16,
    },
    header: {
        paddingHorizontal: 24,
        paddingBottom: 16,
        borderBottomWidth: 1,
        borderBottomColor: '#F3F4F6',
        marginBottom: 8,
    },
    title: {
        fontSize: 14,
        fontWeight: '700',
        color: '#9CA3AF',
        textAlign: 'center',
        letterSpacing: 1,
        textTransform: 'uppercase',
    },
    content: {
        paddingHorizontal: 16,
    },
    actionButton: {
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
        paddingVertical: 16,
        paddingHorizontal: 8,
    },
    actionBorder: {
        borderBottomWidth: 1,
        borderBottomColor: '#F9FAFB',
    },
    actionContent: {
        flexDirection: 'row',
        alignItems: 'center',
    },
    iconContainer: {
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: '#F3F4F6',
        alignItems: 'center',
        justifyContent: 'center',
        marginRight: 16,
    },
    destructiveIcon: {
        backgroundColor: '#FEE2E2',
    },
    actionText: {
        fontSize: 16,
        fontWeight: '600',
        color: '#1F2937',
    },
    destructiveText: {
        color: '#EF4444',
    },
    cancelText: {
        color: '#6B7280',
    },
    actionSubtitle: {
        fontSize: 12,
        color: '#9CA3AF',
        marginTop: 2,
    },
});
