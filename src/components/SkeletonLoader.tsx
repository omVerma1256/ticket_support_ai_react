import React from 'react';

/**
 * Reusable skeleton loaders for async content.
 * Uses the .skeleton CSS class from index.css.
 */

// ─── Message bubble skeleton ───
export const SkeletonMessage: React.FC<{ isUser?: boolean }> = ({
  isUser = false,
}) => (
  <div
    style={{
      display: 'flex',
      alignItems: 'flex-end',
      gap: '0.75rem',
      maxWidth: '75%',
      alignSelf: isUser ? 'flex-end' : 'flex-start',
      flexDirection: isUser ? 'row-reverse' : 'row',
    }}
  >
    {/* Avatar */}
    <div
      className="skeleton"
      style={{
        width: '30px',
        height: '30px',
        borderRadius: '50%',
        flexShrink: 0,
      }}
    />
    {/* Bubble */}
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '0.4rem',
        flex: 1,
      }}
    >
      <div
        className="skeleton"
        style={{ height: '10px', width: '60px', borderRadius: '4px' }}
      />
      <div
        className="skeleton"
        style={{ height: '14px', width: '100%', borderRadius: '6px' }}
      />
      <div
        className="skeleton"
        style={{ height: '14px', width: '80%', borderRadius: '6px' }}
      />
      <div
        className="skeleton"
        style={{ height: '14px', width: '90%', borderRadius: '6px' }}
      />
      <div
        className="skeleton"
        style={{ height: '10px', width: '80px', borderRadius: '4px', alignSelf: 'flex-end' }}
      />
    </div>
  </div>
);

// ─── History list item skeleton ───
export const SkeletonHistoryItem: React.FC = () => (
  <div
    style={{
      padding: '1rem',
      border: '1px solid var(--border-color)',
      borderRadius: 'var(--radius-md)',
      display: 'flex',
      flexDirection: 'column',
      gap: '0.5rem',
    }}
  >
    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
      <div
        className="skeleton"
        style={{ height: '14px', width: '90px', borderRadius: '4px' }}
      />
      <div
        className="skeleton"
        style={{ height: '14px', width: '60px', borderRadius: '100px' }}
      />
    </div>
    <div
      className="skeleton"
      style={{ height: '16px', width: '80%', borderRadius: '4px' }}
    />
    <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '0.25rem' }}>
      <div
        className="skeleton"
        style={{ height: '12px', width: '70px', borderRadius: '4px' }}
      />
      <div
        className="skeleton"
        style={{ height: '14px', width: '14px', borderRadius: '50%' }}
      />
    </div>
  </div>
);

// ─── Full chat message list skeleton (shows on initial load) ───
export const SkeletonChatMessages: React.FC = () => (
  <div
    style={{
      flex: 1,
      overflowY: 'auto',
      padding: '1.5rem',
      display: 'flex',
      flexDirection: 'column',
      gap: '1.25rem',
    }}
  >
    <SkeletonMessage isUser={false} />
    <SkeletonMessage isUser={true} />
    <SkeletonMessage isUser={false} />
  </div>
);
