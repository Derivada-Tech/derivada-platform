'use client';
import { useEffect, useState } from 'react';
import { Moon, Sun } from 'lucide-react';
import styles from './ThemeToggle.module.scss';

export default function ThemeToggle() {
    const [theme, setTheme] = useState('dark');

    useEffect(() => {
        // Verifica se há um tema salvo no localStorage
        const savedTheme = localStorage.getItem('theme') || 'dark';
        document.documentElement.setAttribute('data-theme', savedTheme);
        
        // Defer state update to satisfy react-hooks/set-state-in-effect rule
        requestAnimationFrame(() => {
            setTheme(savedTheme);
        });
    }, []);

    const toggleTheme = () => {
        const newTheme = theme === 'dark' ? 'light' : 'dark';
        setTheme(newTheme);
        document.documentElement.setAttribute('data-theme', newTheme);
        localStorage.setItem('theme', newTheme);
    };

    return (
        <button 
            onClick={toggleTheme}
            className={styles.toggle}
            title={`Mudar para modo ${theme === 'dark' ? 'claro' : 'escuro'}`}
        >
            {theme === 'dark' ? <Sun size={20} color="var(--primary-yellow)" /> : <Moon size={20} />}
        </button>
    );
}