import React, { useState } from 'react';
import {
    StyleSheet,
    View,
    Text,
    TextInput,
    TouchableOpacity,
    KeyboardAvoidingView,
    Platform,
    Alert,
    Image
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { LinearGradient } from 'expo-linear-gradient';

export default function SignupScreen() {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const { register, isLoading } = useAuth();
    const { theme, isDark } = useTheme();
    const navigation = useNavigation<any>();

    const handleSignup = async () => {
        if (!username.trim() || !password.trim()) {
            Alert.alert('Error', 'Please fill in all fields');
            return;
        }

        const res = await register(username.trim(), password.trim());
        if (!res.success) {
            Alert.alert('Signup Failed', res.error || 'Could not create account');
        }
    };

    return (
        <View style={[styles.container, { backgroundColor: theme.colors.background }]}>
            {/* Background Aesthetic */}
            {!isDark && (
                <View style={styles.lightBackgroundDecor}>
                    <LinearGradient
                        colors={['rgba(79, 70, 229, 0.1)', 'transparent']}
                        style={styles.gradientSpot1}
                    />
                    <LinearGradient
                        colors={['rgba(236, 72, 153, 0.1)', 'transparent']}
                        style={styles.gradientSpot2}
                    />
                </View>
            )}

            <KeyboardAvoidingView
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
                style={styles.contentContainer}
            >
                <View style={[styles.card, { backgroundColor: isDark ? 'rgba(30, 41, 59, 0.7)' : '#FFFFFF' }]}>
                    <View style={styles.header}>
                        {/* Optional: Add Logo here too or keep simple */}
                        <Text style={[styles.title, { color: theme.colors.text.primary }]}>Create Account</Text>
                        <Text style={[styles.subtitle, { color: theme.colors.text.secondary }]}>
                            Start your personal journey
                        </Text>
                    </View>

                    <View style={styles.form}>
                        <View style={styles.inputContainer}>
                            <Text style={[styles.label, { color: theme.colors.text.tertiary }]}>Username</Text>
                            <View style={[styles.inputWrapper, {
                                backgroundColor: isDark ? 'rgba(15, 23, 42, 0.6)' : '#F1F5F9',
                                borderColor: isDark ? 'rgba(255,255,255,0.05)' : '#E2E8F0'
                            }]}>
                                <Ionicons name="person-outline" size={20} color={theme.colors.text.tertiary} style={styles.inputIcon} />
                                <TextInput
                                    style={[styles.input, { color: theme.colors.text.primary }]}
                                    placeholder="Choose a username"
                                    placeholderTextColor={theme.colors.text.tertiary}
                                    value={username}
                                    onChangeText={setUsername}
                                    autoCapitalize="none"
                                />
                            </View>
                        </View>

                        <View style={styles.inputContainer}>
                            <Text style={[styles.label, { color: theme.colors.text.tertiary }]}>Password</Text>
                            <View style={[styles.inputWrapper, {
                                backgroundColor: isDark ? 'rgba(15, 23, 42, 0.6)' : '#F1F5F9',
                                borderColor: isDark ? 'rgba(255,255,255,0.05)' : '#E2E8F0'
                            }]}>
                                <Ionicons name="lock-closed-outline" size={20} color={theme.colors.text.tertiary} style={styles.inputIcon} />
                                <TextInput
                                    style={[styles.input, { color: theme.colors.text.primary }]}
                                    placeholder="Create a password"
                                    placeholderTextColor={theme.colors.text.tertiary}
                                    value={password}
                                    onChangeText={setPassword}
                                    secureTextEntry={!showPassword}
                                    autoCapitalize="none"
                                />
                                <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                                    <Ionicons
                                        name={showPassword ? "eye-off-outline" : "eye-outline"}
                                        size={20}
                                        color={theme.colors.text.tertiary}
                                    />
                                </TouchableOpacity>
                            </View>
                        </View>

                        <TouchableOpacity
                            style={[styles.button, { backgroundColor: theme.colors.primary }]}
                            onPress={handleSignup}
                            disabled={isLoading}
                        >
                            <Text style={styles.buttonText}>
                                {isLoading ? 'Creating...' : 'Sign Up'}
                            </Text>
                        </TouchableOpacity>

                        <TouchableOpacity style={styles.footerLink} onPress={() => navigation.navigate('Login')}>
                            <Text style={[styles.footerText, { color: theme.colors.text.secondary }]}>
                                Already have an account? <Text style={[styles.linkText, { color: theme.colors.primary }]}>Log In</Text>
                            </Text>
                        </TouchableOpacity>
                    </View>
                </View>
            </KeyboardAvoidingView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
    },
    lightBackgroundDecor: {
        ...StyleSheet.absoluteFillObject,
        overflow: 'hidden',
    },
    gradientSpot1: {
        position: 'absolute',
        top: -100,
        right: -100, // Mirrored pos for Signup
        width: 300,
        height: 300,
        borderRadius: 150,
    },
    gradientSpot2: {
        position: 'absolute',
        bottom: -50,
        left: -50, // Mirrored pos
        width: 400,
        height: 400,
        borderRadius: 200,
    },
    contentContainer: {
        flex: 1,
        justifyContent: 'center',
        padding: 24,
    },
    card: {
        borderRadius: 24,
        padding: 30,
        // Shadow for Light Mode
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.05,
        shadowRadius: 20,
        elevation: 5,
    },
    header: {
        alignItems: 'center',
        marginBottom: 30,
    },
    title: {
        fontSize: 28,
        fontWeight: '800',
        marginBottom: 8,
        letterSpacing: -0.5,
    },
    subtitle: {
        fontSize: 16,
        fontWeight: '500',
    },
    form: {
        gap: 20,
    },
    inputContainer: {
        gap: 8,
    },
    label: {
        fontSize: 12,
        fontWeight: '700',
        textTransform: 'uppercase',
        letterSpacing: 1,
    },
    inputWrapper: {
        flexDirection: 'row',
        alignItems: 'center',
        borderRadius: 16,
        paddingHorizontal: 16,
        height: 56,
        borderWidth: 1,
    },
    inputIcon: {
        marginRight: 12,
    },
    input: {
        flex: 1,
        fontSize: 16,
    },
    button: {
        height: 56,
        borderRadius: 16,
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 10,
        shadowColor: '#4F46E5',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 12,
        elevation: 8,
    },
    buttonText: {
        color: '#FFFFFF',
        fontSize: 18,
        fontWeight: 'bold',
        letterSpacing: 0.5,
    },
    footerLink: {
        alignItems: 'center',
        marginTop: 16,
    },
    footerText: {
        fontSize: 14,
    },
    linkText: {
        fontWeight: '700',
    },
});
