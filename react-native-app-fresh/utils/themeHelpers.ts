import { theme } from '../constants/theme';

export const getThemeColors = (color?: string) => {
    switch (color) {
        case 'violet': return {
            bg: '#7c3aed', // violet-600
            text: '#7c3aed',
            light: '#f5f3ff', // violet-50
            border: '#ede9fe', // violet-100
            shadow: '#ddd6fe',
            ring: '#8b5cf6'
        };
        case 'blue': return {
            bg: '#3b82f6', // blue-500
            text: '#3b82f6',
            light: '#eff6ff', // blue-50
            border: '#dbeafe', // blue-100
            shadow: '#bfdbfe',
            ring: '#60a5fa'
        };
        case 'orange': return {
            bg: '#f97316', // orange-500
            text: '#f97316',
            light: '#fff7ed', // orange-50
            border: '#ffedd5', // orange-100
            shadow: '#fed7aa',
            ring: '#fb923c'
        };
        case 'pink': return {
            bg: '#ec4899', // pink-500
            text: '#ec4899',
            light: '#fdf2f8', // pink-50
            border: '#fce7f3', // pink-100
            shadow: '#fbcfe8',
            ring: '#f472b6'
        };
        case 'yellow': return {
            bg: '#eab308', // yellow-500
            text: '#ca8a04', // yellow-600 (darker for text)
            light: '#fefce8', // yellow-50
            border: '#fef9c3', // yellow-100
            shadow: '#fde047',
            ring: '#facc15'
        };
        case 'green': return {
            bg: '#10b981', // emerald-500
            text: '#10b981',
            light: '#ecfdf5', // emerald-50
            border: '#d1fae5', // emerald-100
            shadow: '#6ee7b7',
            ring: '#34d399'
        };
        case 'red': return {
            bg: '#ef4444', // red-500
            text: '#ef4444',
            light: '#fef2f2', // red-50
            border: '#fee2e2', // red-100
            shadow: '#fca5a5',
            ring: '#f87171'
        };
        case 'indigo': return {
            bg: '#6366f1', // indigo-500
            text: '#6366f1',
            light: '#eef2ff', // indigo-50
            border: '#e0e7ff', // indigo-100
            shadow: '#c7d2fe',
            ring: '#818cf8'
        };
        case 'cyan': return {
            bg: '#06b6d4', // cyan-500
            text: '#0891b2', // cyan-600
            light: '#ecfeff', // cyan-50
            border: '#cffafe', // cyan-100
            shadow: '#a5f3fc',
            ring: '#22d3ee'
        };
        case 'teal': return {
            bg: '#14b8a6', // teal-500
            text: '#0d9488', // teal-600
            light: '#f0fdfa', // teal-50
            border: '#ccfbf1', // teal-100
            shadow: '#99f6e4',
            ring: '#2dd4bf'
        };
        default: return {
            bg: '#1f2937', // gray-800
            text: '#1f2937',
            light: '#f9fafb', // gray-50
            border: '#e5e7eb', // gray-200
            shadow: '#d1d5db',
            ring: '#9ca3af'
        };
    }
};

export const getRandomTheme = () => {
    const themes = ['violet', 'blue', 'orange', 'pink', 'yellow', 'green', 'red', 'indigo', 'cyan', 'teal'];
    return themes[Math.floor(Math.random() * themes.length)];
};
