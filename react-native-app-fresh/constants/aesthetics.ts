// Modern Aesthetics - Vibrant, Gradient-rich, and Glassmorphic

export interface ColorScheme {
    colors: [string, string]; // Gradient start/end
    accent: string; // Text/Icon color
    border: string; // Subtle border
    glow: string; // Shadow glow color
}

// 1. People Palette - Warm, Organic, Engaging
export const peoplePalette: ColorScheme[] = [
    { colors: ['#FF9A9E', '#FECFEF'], accent: '#D63384', border: '#FDB5D6', glow: '#FF9A9E' }, // Flamingo
    { colors: ['#A18CD1', '#FBC2EB'], accent: '#6F42C1', border: '#D8B4E2', glow: '#A18CD1' }, // Lavender Dream
    { colors: ['#84FAB0', '#8FD3F4'], accent: '#0D9488', border: '#A5E9D9', glow: '#84FAB0' }, // Minty Fresh
    { colors: ['#FDA085', '#F6D365'], accent: '#EA580C', border: '#FCD2A9', glow: '#FDA085' }, // Sunset
    { colors: ['#E0C3FC', '#8EC5FC'], accent: '#4F46E5', border: '#C8C6FA', glow: '#8EC5FC' }, // Soft Blue-Purple
    { colors: ['#FFECD2', '#FCB69F'], accent: '#D97706', border: '#FADAC6', glow: '#FCB69F' }, // Peachy
];

// 2. Activities Palette - Energetic, Dynamic
export const activitiesPalette: ColorScheme[] = [
    { colors: ['#4FACFE', '#00F2FE'], accent: '#0284C7', border: '#BAE6FD', glow: '#4FACFE' }, // Electric Blue (Swim/Chill)
    { colors: ['#FF0844', '#FFB199'], accent: '#DC2626', border: '#FECACA', glow: '#FF0844' }, // Intense Red (Gym/Power)
    { colors: ['#43E97B', '#38F9D7'], accent: '#059669', border: '#A7F3D0', glow: '#43E97B' }, // Neon Green (Nature/Hike)
    { colors: ['#FA709A', '#FEE140'], accent: '#DB2777', border: '#FBCFE8', glow: '#FA709A' }, // Pink-Yellow (Creative/Art)
    { colors: ['#667EEA', '#764BA2'], accent: '#4338CA', border: '#C7D2FE', glow: '#667EEA' }, // Deep Purple (Music/Night)
    { colors: ['#F5576C', '#F093FB'], accent: '#BE185D', border: '#FCC2D7', glow: '#F5576C' }, // Berry (Food/Date)
];

// 3. Emotion Palette - Expressive mapped gradients
export const emotionColors: Record<string, { colors: [string, string], accent: string, border: string, emoji: string }> = {
    happy: { colors: ['#FFD200', '#F7971E'], accent: '#B45309', border: '#FCD34D', emoji: '🤩' }, // Gold
    excited: { colors: ['#FF9A9E', '#FECFEF'], accent: '#BE185D', border: '#FBCFE8', emoji: '🤩' }, // Pink Poptart
    sad: { colors: ['#cfd9df', '#e2ebf0'], accent: '#475569', border: '#CBD5E1', emoji: '😢' }, // Cloudy Grey
    depressed: { colors: ['#29323c', '#485563'], accent: '#E2E8F0', border: '#64748B', emoji: '🌑' }, // Stormy Dark
    angry: { colors: ['#ff9966', '#ff5e62'], accent: '#991B1B', border: '#FCA5A5', emoji: '😠' }, // Fire
    anxious: { colors: ['#cc2b5e', '#753a88'], accent: '#FAE8FF', border: '#E9D5FF', emoji: '😰' }, // Deep Purple Stress
    stressed: { colors: ['#EB3349', '#F45C43'], accent: '#FFFFFF', border: '#FDA4AF', emoji: '😫' }, // Red Alert
    neutral: { colors: ['#E0EAFC', '#CFDEF3'], accent: '#334155', border: '#E2E8F0', emoji: '😐' }, // Clear Sky
    loved: { colors: ['#fcb045', '#fd1d1d'], accent: '#FFFFFF', border: '#FCA5A5', emoji: '🥰' }, // Passion
    chill: { colors: ['#56ab2f', '#a8e063'], accent: '#14532D', border: '#86EFAC', emoji: '😌' }, // Lush Green
};

// Deterministic helpers (Updated for new types)
export const getPersonColor = (name: string | null | undefined): ColorScheme => {
    if (!name) return peoplePalette[0];
    let hash = 0;
    for (let i = 0; i < name.length; i++) {
        hash = name.charCodeAt(i) + ((hash << 5) - hash);
    }
    const index = Math.abs(hash) % peoplePalette.length;
    return peoplePalette[index];
};

export const getActivityColor = (name: string | null | undefined): ColorScheme => {
    if (!name) return activitiesPalette[0];
    const n = name.toLowerCase();

    if (n.includes('gym') || n.includes('lift') || n.includes('work')) return activitiesPalette[1]; // Red
    if (n.includes('swim') || n.includes('pool') || n.includes('water')) return activitiesPalette[0]; // Blue
    if (n.includes('walk') || n.includes('hike') || n.includes('run') || n.includes('nature')) return activitiesPalette[2]; // Green
    if (n.includes('art') || n.includes('paint') || n.includes('create')) return activitiesPalette[3]; // Pink/Yellow
    if (n.includes('music') || n.includes('sing') || n.includes('dance')) return activitiesPalette[4]; // Purple
    if (n.includes('food') || n.includes('eat') || n.includes('cook')) return activitiesPalette[5]; // Berry

    // Fallback
    let hash = 0;
    for (let i = 0; i < name.length; i++) {
        hash = name.charCodeAt(i) + ((hash << 5) - hash);
    }
    const index = Math.abs(hash) % activitiesPalette.length;
    return activitiesPalette[index];
};

export const getFeelingAesthetic = (moodName: string | null | undefined) => {
    if (!moodName) return { colors: ['#fdfbfb', '#ebedee'], accent: '#334155', border: '#E2E8F0', emoji: '✨' }; // White Gray
    const lower = moodName.toLowerCase();

    if (lower.includes('happy') || lower.includes('good') || lower.includes('great')) return emotionColors.happy;
    if (lower.includes('excit') || lower.includes('pump')) return emotionColors.excited;
    if (lower.includes('sad') || lower.includes('bad') || lower.includes('cry')) return emotionColors.sad;
    if (lower.includes('angr') || lower.includes('mad')) return emotionColors.angry;
    if (lower.includes('depress') || lower.includes('lone')) return emotionColors.depressed;
    if (lower.includes('anx') || lower.includes('worr')) return emotionColors.anxious;
    if (lower.includes('lov') || lower.includes('heart')) return emotionColors.loved;
    if (lower.includes('chill') || lower.includes('calm')) return emotionColors.chill;

    return { colors: ['#fdfbfb', '#ebedee'], accent: '#334155', border: '#E2E8F0', emoji: '✨' }; // Default
};

