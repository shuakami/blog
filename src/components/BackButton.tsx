'use client';

import { useRouter } from 'next/navigation';
import { ChevronLeft } from '@/components/Kubai';
import { triggerHaptic, HapticFeedback } from '@/utils/haptics';

export default function BackButton() {
  const router = useRouter();
  
  return (
    <button
      onClick={() => {
        triggerHaptic(HapticFeedback.Medium)
        router.back()
      }}
      className="inline-flex items-center gap-2 text-sm text-ink transition-colors"
      aria-label="返回上一页"
    >
      <ChevronLeft className="w-4 h-4" />
      <span>返回</span>
    </button>
  );
} 