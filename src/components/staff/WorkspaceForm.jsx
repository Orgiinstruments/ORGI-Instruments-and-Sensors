'use client';

import { useActionState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { saveStaffOperation } from '@/app/actions/staffOperations';

export default function WorkspaceForm({ operation, id, children, label = 'Save', className = '', handler = saveStaffOperation }) {
  const [state, action, pending] = useActionState(handler, {});
  const router = useRouter();
  useEffect(() => {
    if (state.success && state.next) {
      router.push(state.next);
      router.refresh();
    }
  }, [state, router]);
  return <form action={action} className={`space-y-3 print:hidden ${className}`}>
    <input type="hidden" name="operation" value={operation} />
    {id && <input type="hidden" name="id" value={id} />}
    {children}
    {state.error && <p role="alert" className="text-sm text-red-300">{state.error}</p>}
    {state.success && <p role="status" className="text-sm text-emerald-300">{state.success}</p>}
    <button disabled={pending} className="rounded bg-blue-600 px-4 py-2 text-sm text-white disabled:opacity-50">{pending ? 'Saving...' : label}</button>
  </form>;
}
