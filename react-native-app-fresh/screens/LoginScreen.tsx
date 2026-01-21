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

export default function LoginScreen() {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const { login, isLoading } = useAuth();
    const { theme, isDark } = useTheme();
    const navigation = useNavigation<any>();

    const handleLogin = async () => {
        if (!username.trim() || !password.trim()) {
            Alert.alert('Error', 'Please fill in all fields');
            return;
        }

        const res = await login(username.trim(), password.trim());
        if (!res.success) {
            Alert.alert('Login Failed', res.error || 'Invalid credentials');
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
                        <View style={styles.logoContainer}>
                            <Image
                                source={require('../assets/logo-new.png')}
                                style={styles.logo}
                                resizeMode="contain"
                            />
                        </View>
                        <Text style={[styles.title, { color: theme.colors.text.primary }]}>Welcome Back</Text>
                        <Text style={[styles.subtitle, { color: theme.colors.text.secondary }]}>
                            Sign in to continue your diary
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
                                    placeholder="Enter your username"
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
                                    placeholder="Enter your password"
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
                            onPress={handleLogin}
                            disabled={isLoading}
                        >
                            <Text style={styles.buttonText}>
                                {isLoading ? 'Signing In...' : 'Sign In'}
                            </Text>
                        </TouchableOpacity>

                        <TouchableOpacity style={styles.footerLink} onPress={() => navigation.navigate('Signup')}>
                            <Text style={[styles.footerText, { color: theme.colors.text.secondary }]}>
                                Don't have an account? <Text style={[styles.linkText, { color: theme.colors.primary }]}>Sign Up</Text>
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
        left: -100,
        width: 300,
        height: 300,
        borderRadius: 150,
    },
    gradientSpot2: {
        position: 'absolute',
        bottom: -50,
        right: -50,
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
    logoContainer: {
        marginBottom: 20,
        shadowColor: "#4F46E5",
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.2,
        shadowRadius: 8,
        elevation: 4,
    },
    logo: {
        width: 80,
        height: 80,
        borderRadius: 20,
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
        marginLeft: 12,
    },
    button: {
        backgroundColor: '#7C3AED', // Primary Purple
        height: 56,
        borderRadius: 16,
        flexDirection: 'row',
        justifyContent: 'center',
        alignItems: 'center',
        marginTop: 10,
        shadowColor: '#7C3AED',
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.5,
        shadowRadius: 12,
        elevation: 8,
        gap: 10,
    },
    buttonText: {
        color: '#FFFFFF',
        fontSize: 18,
        fontWeight: 'bold',
        letterSpacing: 0.5,
    },
    footerLink: {
        alignItems: 'center',
        marginTop: 24,
    },
    footerText: {
        fontSize: 14,
        color: '#94A3B8',
    },
    linkText: {
        color: '#A78BFA', // Light Purple
        fontWeight: '700',
    },
});
