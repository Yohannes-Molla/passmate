import type { ReactNode } from 'react';

interface CardProps {
    children: ReactNode;
    title?: string;
    style?: React.CSSProperties;
}

const Card = ({ children, title, style }: CardProps) => {
    return (
        <div style={{ ...styles.card, ...style }}>
            {title && <h3 style={styles.title}>{title}</h3>}
            {children}
        </div>
    );
};

const styles = {
    card: {
        backgroundColor: 'var(--color-surface)',
        borderRadius: 'var(--radius-lg)',
        padding: 'var(--spacing-md)',
        boxShadow: 'var(--shadow-sm)',
        border: '1px solid var(--color-border)',
    } as React.CSSProperties,
    title: {
        fontSize: '1.125rem',
        marginBottom: 'var(--spacing-md)',
        color: 'var(--color-text-main)',
    } as React.CSSProperties,
};

export default Card;
