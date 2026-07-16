import { useForm } from 'react-hook-form';

export function useTechnicalForm(options = {}) {
  return useForm({
    mode: 'onTouched',
    ...options,
  });
}
