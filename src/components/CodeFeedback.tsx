import { Check, Copy, X } from './Kubai';

export function CodeFeedback({ result }: { result: 'copy' | 'done' | 'error' }) {
  return (
    <span className="code-feedback" aria-hidden>
      <Copy size={16} data-visible={result === 'copy'} />
      <Check size={16} data-visible={result === 'done'} />
      <X size={16} data-visible={result === 'error'} />
    </span>
  );
}
