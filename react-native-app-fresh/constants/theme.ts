export const theme = {
    colors: {
        primary: '#4F46E5', // Indigo 600 - Deep, rich primary
        secondary: '#8B5CF6', // Violet 500 - Vibrant secondary
        accent: '#F472B6', // Pink 400 - Playful accent
        background: '#F8FAFC', // Slate 50 - Cool, clean background
        surface: '#FFFFFF', // White surface
        surfaceHighlight: '#F1F5F9', // Slate 100
        text: {
            primary: '#0F172A', // Slate 900 - High contrast
            secondary: '#475569', // Slate 600 - Readable secondary
            tertiary: '#94A3B8', // Slate 400 - Subtle
            white: '#FFFFFF',
            inverse: '#FFFFFF',
        },
        border: '#E2E8F0', // Slate 200
        error: '#EF4444', // Red 500
        success: '#10B981', // Emerald 500
        warning: '#F59E0B', // Amber 500
        info: '#3B82F6', // Blue 500
        gradients: {
            primary: ['#4F46E5', '#7C3AED'], // Indigo to Violet
            secondary: ['#EC4899', '#8B5CF6'], // Pink to Violet
            success: ['#10B981', '#34D399'], // Emerald to Teal
            warm: ['#F59E0B', '#F97316'], // Amber to Orange
        }
    },
    spacing: {
        xs: 4,
        s: 8,
        m: 16,
        l: 24,
        xl: 32,
        xxl: 48,
    },
    borderRadius: {
        s: 8,
        m: 12,
        l: 16,
        xl: 24,
        xxl: 32,
        full: 9999,
    },
    shadows: {
        soft: {
            shadowColor: '#64748B',
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.05,
            shadowRadius: 12,
            elevation: 2,
        },
        medium: {
            shadowColor: '#64748B',
            shadowOffset: { width: 0, height: 8 },
            shadowOpacity: 0.08,
            shadowRadius: 24,
            elevation: 8,
        },
        strong: {
            shadowColor: '#4F46E5',
            shadowOffset: { width: 0, height: 12 },
            shadowOpacity: 0.15,
            shadowRadius: 32,
            elevation: 16,
        },
        glow: {
            shadowColor: '#8B5CF6',
            shadowOffset: { width: 0, height: 0 },
            shadowOpacity: 0.3,
            shadowRadius: 20,
            elevation: 10,
        }
    },
    typography: {
        h1: {
            fontSize: 32,
            fontWeight: '800' as '800',
            lineHeight: 40,
            letterSpacing: -0.8,
            color: '#0F172A',
        },
        h2: {
            fontSize: 24,
            fontWeight: '700' as '700',
            lineHeight: 32,
            letterSpacing: -0.5,
            color: '#0F172A',
        },
        h3: {
            fontSize: 20,
            fontWeight: '600' as '600',
            lineHeight: 28,
            letterSpacing: -0.3,
            color: '#0F172A',
        },
        body: {
            fontSize: 16,
            fontWeight: '400' as '400',
            lineHeight: 24,
            letterSpacing: -0.1,
            color: '#334155',
        },
        bodySmall: {
            fontSize: 14,
            fontWeight: '500' as '500',
            lineHeight: 20,
            color: '#64748B',
        },
        caption: {
            fontSize: 12,
            fontWeight: '600' as '600',
            lineHeight: 16,
            letterSpacing: 0.5,
            textTransform: 'uppercase' as 'uppercase',
            color: '#94A3B8',
        },
        button: {
            fontSize: 16,
            fontWeight: '600' as '600',
            lineHeight: 24,
            letterSpacing: -0.2,
        }
    }
};
