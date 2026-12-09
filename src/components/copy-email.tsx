'use client';
import editorialStyles from './editorial.module.css';
import styles from '@/app/contact/page.module.css';
import { useState } from 'react';
export function CopyEmail({ email }: { email: string }) {
  const [state, setState] = useState<'ready' | 'pending' | 'copied' | 'error'>('ready');
  async function copy() {
    setState('pending');
    try {
      await navigator.clipboard.writeText(email);
      setState('copied');
    } catch {
      setState('error');
    }
  }
  return (
    <div>
      <button
        className={editorialStyles.plainButton}
        type="button"
        onClick={copy}
        disabled={state === 'pending'}
      >
        {state === 'pending' ? 'Copying…' : 'Copy email address'}
      </button>
      <p className={styles.statusLine} role="status">
        {state === 'copied'
          ? 'Email address copied.'
          : state === 'error'
            ? 'Copying isn’t available. Select the address or open your email app.'
            : ''}
      </p>
    </div>
  );
}
