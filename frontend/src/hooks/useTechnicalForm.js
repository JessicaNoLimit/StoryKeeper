import { useForm } from 'react-hook-form';

export function useTechnicalForm(options = {}) {
  return useForm({
    mode: 'onSubmit',
    ...options,
  });
}
