'use client';

import { useRef } from 'react';
import { uploadAvatar } from './actions';

export default function AvatarUpload({ avatarUrl, initial }: { avatarUrl: string; initial: string }) {
  const inputRef = useRef<HTMLInputElement>(null);
  return (
    <form action={uploadAvatar}>
      <input ref={inputRef} type="file" name="avatar" accept="image/jpeg,image/png,image/webp,image/gif" required className="hidden"
        onChange={(event) => { if (event.currentTarget.files?.length) event.currentTarget.form?.requestSubmit(); }} />
      <button type="button" onClick={() => inputRef.current?.click()} aria-label="Change profile photo" title="Change profile photo"
        className="group relative flex h-28 w-28 shrink-0 items-center justify-center overflow-hidden rounded-full border-4 border-[#f1ece3] bg-[#e9e3d8] text-4xl font-semibold text-[#52695a] focus:outline-none focus:ring-2 focus:ring-[#52695a]">
        {avatarUrl ? <img src={avatarUrl} alt="Profile" className="h-full w-full object-cover" /> : initial}
        <span className="absolute inset-0 flex items-center justify-center bg-[#263b31]/0 text-white opacity-0 transition group-hover:bg-[#263b31]/45 group-hover:opacity-100">＋</span>
      </button>
    </form>
  );
}
