import { FormField } from '../forms/FormField.jsx';
import { FormTextarea } from '../forms/FormTextarea.jsx';

export function JournalEntryFields({
  register,
  errors,
  showDateField = true,
  titleLabel = 'T\u00edtulo',
  contentLabel = 'Contenido',
  contentHelpText = 'Escribe con libertad. Tu entrada quedar\u00e1 guardada tal y como la escribas.',
  contentPlaceholder = 'Hoy...',
  disabled = false,
}) {
  return (
    <div className="space-y-5">
      {showDateField ? (
        <FormField
          id="entry_date"
          type="date"
          label="Fecha"
          error={errors.entry_date?.message}
          disabled={disabled}
          {...register('entry_date', {
            required: 'Elige la fecha de la entrada.',
          })}
        />
      ) : null}

      <FormField
        id="title"
        type="text"
        label={titleLabel}
        placeholder="Opcional"
        error={errors.title?.message}
        helpText="Puedes dejarlo vac\u00edo si prefieres una entrada sin t\u00edtulo."
        disabled={disabled}
        {...register('title', {
          maxLength: {
            value: 120,
            message: 'El t\u00edtulo no puede superar 120 caracteres.',
          },
        })}
      />

      <FormTextarea
        id="content"
        label={contentLabel}
        placeholder={contentPlaceholder}
        error={errors.content?.message}
        helpText={contentHelpText}
        rows={14}
        disabled={disabled}
        {...register('content', {
          required: 'Escribe el contenido de la entrada.',
          minLength: {
            value: 1,
            message: 'El contenido no puede estar vac\u00edo.',
          },
          maxLength: {
            value: 12000,
            message: 'La entrada no puede superar 12000 caracteres.',
          },
        })}
      />
    </div>
  );
}
